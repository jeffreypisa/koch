<?php

/** Non-destructive attachment crops and responsive derivatives, shared by all image placements. */
final class BlancoImageCrops {
    public const META='_blanco_crops';
    public function __construct() {
        add_action('admin_enqueue_scripts',[$this,'assets']);
        add_filter('attachment_fields_to_edit',[$this,'attachment_fields'],20,2);
        add_filter('wp_prepare_attachment_for_js',[$this,'attachment_data'],20,3);
        add_action('wp_ajax_blanco_image_crops',[$this,'ajax']);
    }
    public function assets(): void {
        if (!current_user_can('upload_files')) return;
        wp_enqueue_media();
        $base=get_template_directory_uri();
        wp_enqueue_script('blanco-image-crops',$base.'/assets/js/admin/image-crops.js',['jquery','media-views'],filemtime(__DIR__.'/../assets/js/admin/image-crops.js'),true);
        wp_localize_script('blanco-image-crops','blancoCrops',['url'=>admin_url('admin-ajax.php'),'nonce'=>wp_create_nonce('blanco_image_crops')]);
        wp_enqueue_style('blanco-image-crops',$base.'/assets/css/admin/image-crops.css',[],filemtime(__DIR__.'/../assets/css/admin/image-crops.css'));
    }
    public function attachment_fields(array $fields,$post): array {
        if (wp_attachment_is_image($post->ID)&&current_user_can('edit_post',$post->ID)) $fields['blanco_crops']=['label'=>'Uitsnedes','input'=>'html','html'=>'<button type="button" class="button" data-image-crops="'.(int)$post->ID.'">Uitsnedes aanpassen</button>'];
        return $fields;
    }
    public function attachment_data(array $data,$post,$meta): array {
        $data['blancoCrop']=wp_attachment_is_image($post->ID)&&current_user_can('edit_post',$post->ID); return $data;
    }
    public static function rectangle(int $width,int $height,array $ratio,array $choice=[]): array {
        $aspect=$ratio['w']/$ratio['h'];
        $zoom=max(1,min(8,(float)($choice['zoom']??1)));
        $w=min($width,$height*$aspect)/$zoom; $h=$w/$aspect;
        $x=max(0,min($width-$w,(float)($choice['x']??.5)*$width-$w/2));
        $y=max(0,min($height-$h,(float)($choice['y']??.5)*$height-$h/2));
        return [(int)round($x),(int)round($y),max(1,(int)round($w)),max(1,(int)round($h))];
    }
    public static function clean(array $choice): array {
        foreach (['x'=>[0,1,.5],'y'=>[0,1,.5],'zoom'=>[1,8,1]] as $key=>[$min,$max,$default]) {
            if (isset($choice[$key])&&!is_numeric($choice[$key])) throw new RuntimeException('Ongeldige uitsnede.');
            $choice[$key]=max($min,min($max,(float)($choice[$key]??$default)));
        }
        return array_intersect_key($choice,array_flip(['x','y','zoom']));
    }
    public static function variants(int $id,string $key): array {
        $ratio=BlancoImageRatios::definitions()[$key]??null;
        $meta=wp_get_attachment_metadata($id);
        $file=get_attached_file($id);
        if (!$ratio||!is_array($meta)||empty($meta['width'])||empty($meta['height'])||!$file||!is_file($file)||get_post_mime_type($id)==='image/svg+xml') return [];
        $crops=get_post_meta($id,self::META,true)?:[];
        $choice=$crops['ratios'][$key]??$crops['focus']??apply_filters('blanco_default_image_crop',[],$id,$key);
        [$x,$y,$w,$h]=self::rectangle((int)$meta['width'],(int)$meta['height'],$ratio,$choice);
        $maxWidth=min($w,$ratio['max_width']??1600);
        $signature=[$ratio['w'],$ratio['h'],$choice,$meta['width'],$meta['height'],filemtime($file)];
        if ($maxWidth!==min($w,1600)) $signature[]=$maxWidth;
        $hash=substr(hash('sha256',wp_json_encode($signature)),0,12);
        $prefix='blanco-'.$key.'-'.$hash.'-';
        $existing=[];
        foreach($meta['sizes']??[] as $name=>$size) if(str_starts_with($name,$prefix)&&is_file(dirname($file).'/'.$size['file'])) $existing[]=$size;
        if ($existing) return $existing;
        $lock='blanco_crop_lock_'.$id;
        $locked=(int)get_option($lock,0);
        if ($locked&&$locked<time()-120) delete_option($lock);
        if (!add_option($lock,time(),'','no')) return [];
        $generated=[];
        try {
            $targets=array_filter([320,640,960,1600,1920],static fn($size)=>$size<$maxWidth);
            $targets[]=$maxWidth;
            foreach($targets as $target) {
                $editor=wp_get_image_editor($file);
                if (is_wp_error($editor)) break;
                $result=$editor->crop($x,$y,$w,$h,$target,max(1,(int)round($target*$ratio['h']/$ratio['w'])),false);
                if (is_wp_error($result)) break;
                $saved=$editor->save($editor->generate_filename($key.'-'.$hash.'-'.$target));
                if (is_wp_error($saved)) break;
                $generated[$prefix.$target]=['file'=>basename($saved['path']),'width'=>$saved['width'],'height'=>$saved['height'],'mime-type'=>$saved['mime-type']];
            }
            if (count($generated)!==count($targets)) {
                foreach($generated as $size) wp_delete_file(dirname($file).'/'.$size['file']);
                return [];
            }
            // Fresh metadata avoids overwriting unrelated sizes added by another request.
            $meta=wp_get_attachment_metadata($id);
            foreach($meta['sizes']??[] as $name=>$size) {
                if (str_starts_with($name,'blanco-'.$key.'-')&&!str_starts_with($name,$prefix)) {
                    wp_delete_file(dirname($file).'/'.$size['file']); unset($meta['sizes'][$name]);
                }
            }
            $meta['sizes']=array_merge($meta['sizes']??[],$generated);
            wp_update_attachment_metadata($id,$meta);
            return array_values($generated);
        } finally { delete_option($lock); }
    }
    public static function presentation(int $id,$ratio,string $size='full'): array {
        $source=wp_get_attachment_image_src($id,$size);
        if (!$source) return [];
        $data=['url'=>$source[0],'width'=>$source[1],'height'=>$source[2],'srcset'=>wp_get_attachment_image_srcset($id,$size)?:''];
        if (!$ratio||$ratio==='natural') return $data;
        $variants=self::variants($id,(string)$ratio);
        if (!$variants) return $data;
        usort($variants,static fn($a,$b)=>$a['width']<=>$b['width']);
        $base=trailingslashit(dirname(wp_get_attachment_url($id)));
        $largest=end($variants);
        $data=['url'=>$base.$largest['file'],'width'=>$largest['width'],'height'=>$largest['height'],'srcset'=>implode(', ',array_map(static fn($v)=>$base.$v['file'].' '.$v['width'].'w',$variants))];
        return $data;
    }
    public function ajax(): void {
        check_ajax_referer('blanco_image_crops','nonce');
        $id=absint($_POST['id']??0);
        if (!current_user_can('upload_files')||!current_user_can('edit_post',$id)||get_post_type($id)!=='attachment'||!wp_attachment_is_image($id)) wp_send_json_error(['message'=>'Geen toegang tot deze afbeelding.'],403);
        $meta=wp_get_attachment_metadata($id);
        if (empty($meta['width'])||empty($meta['height'])||get_post_mime_type($id)==='image/svg+xml') wp_send_json_error(['message'=>'Uitsnedes zijn beschikbaar voor rasterafbeeldingen, zoals JPG, PNG en WebP.'],400);
        $saved=get_post_meta($id,self::META,true)?:['focus'=>['x'=>.5,'y'=>.5,'zoom'=>1],'ratios'=>[]];
        try {
            if (($_POST['mode']??'get')==='save') {
                $version=hash('sha256',wp_json_encode($saved));
                if (!hash_equals($version,(string)($_POST['version']??''))) throw new RuntimeException('De uitsnedes zijn intussen gewijzigd. Open de cropper opnieuw.');
                $input=json_decode(wp_unslash($_POST['crops']??''),true,16,JSON_THROW_ON_ERROR);
                if (!is_array($input)||!is_array($input['ratios']??null)||count($input['ratios'])>40) throw new RuntimeException('Ongeldige uitsnedes.');
                $next=['focus'=>self::clean($input['focus']??[]),'ratios'=>[]];
                foreach($input['ratios'] as $key=>$choice) {
                    if (!isset(BlancoImageRatios::definitions()[$key])||!is_array($choice)) throw new RuntimeException('Onbekende beeldverhouding.');
                    $next['ratios'][$key]=self::clean($choice);
                }
                update_post_meta($id,self::META,$next);
                foreach(array_keys($next['ratios']) as $key) {
                    if (!self::variants($id,$key)) { update_post_meta($id,self::META,$saved); throw new RuntimeException('De uitsnede kon niet worden gemaakt. De vorige keuzes zijn behouden.'); }
                }
                $saved=$next;
                if(function_exists('sg_cachepress_purge_cache')) sg_cachepress_purge_cache();
            }
            wp_send_json_success(['source'=>wp_get_attachment_url($id),'width'=>$meta['width'],'height'=>$meta['height'],'ratios'=>BlancoImageRatios::definitions(false),'crops'=>$saved,'version'=>hash('sha256',wp_json_encode($saved))]);
        } catch(Throwable $error) { wp_send_json_error(['message'=>$error->getMessage()],400); }
    }
}
