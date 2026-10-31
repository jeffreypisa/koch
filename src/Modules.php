<?php
namespace Blanco;
use Timber\Timber;
final class Modules {
    public function __construct(){
        require_once __DIR__.'/SectionLibrary.php';new \BlancoSectionLibrary();
        require_once get_template_directory().'/components/library/inpage-nav/InpageNav.php';new \Components_InpageNav();
        add_filter('timber/context',static function($context){$context['inpage_settings']=Theme::config()['inpage_nav'];$context['bar_settings']=Theme::config()['bars'];return $context;});
        add_filter('timber/twig',static function($twig){$twig->addFunction(new \Twig\TwigFunction('video',[self::class,'video']));return $twig;});
        add_filter('oembed_result',[self::class,'referrer'],10,2);add_filter('embed_oembed_html',[self::class,'referrer'],10,2);
        add_action('wp_enqueue_scripts',static function(){
            if(Theme::config()['modules']['forms'])wp_enqueue_style('blanco-forms',get_template_directory_uri().'/dist/forms.css',['blanco'],Theme::asset_version('dist/forms.css'));
        },20);
    }
    public static function embed_url(string $url): string {
        $parts=wp_parse_url($url);
        if(!is_array($parts)||($parts['scheme']??'')!=='https'||isset($parts['user'])||isset($parts['pass']))return '';
        $host=strtolower($parts['host']??'');$path=$parts['path']??'';$id='';
        parse_str($parts['query']??'',$query);
        if(in_array($host,['youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com','youtu.be'],true)){
            if($host==='youtu.be')$id=trim($path,'/');
            elseif($path==='/watch')$id=$query['v']??'';
            elseif(preg_match('~^/(?:embed|shorts)/([A-Za-z0-9_-]{11})/?$~',$path,$match))$id=$match[1];
            return is_string($id)&&preg_match('/^[A-Za-z0-9_-]{11}$/D',$id)?'https://www.youtube-nocookie.com/embed/'.$id:'';
        }
        if(in_array($host,['vimeo.com','www.vimeo.com','player.vimeo.com'],true)&&preg_match('~^/(?:video/)?([0-9]+)(?:/([A-Za-z0-9]+))?/?$~',$path,$match)){
            $hash=$query['h']??($match[2]??'');
            return 'https://player.vimeo.com/video/'.$match[1].(is_string($hash)&&preg_match('/^[A-Za-z0-9]+$/D',$hash)?'?h='.$hash:'');
        }
        return '';
    }
    public static function video(string $url,string $title='Video',$poster=0,string $display=''): string {
        $config=Theme::config();if(!$config['modules']['video'])return '';
        $src=self::embed_url($url);if(!$src)return '';
        $title=$title?:'Video';$display=$display?:($config['video']['display']??'popup');
        if($display==='inline')return '<div class="ratio ratio-16x9 video-container"><iframe src="'.esc_url($src).'" title="'.esc_attr($title).'" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
        $image=Components::image($poster,['size'=>'blanco-wide','ratio'=>'16x9']);
        $label=blanco_translate('Video bekijken');
        return '<div class="js-lightgallery" data-lightbox-enabled="'.($config['modules']['gallery']?'1':'0').'"><a class="video-popup-trigger js-gallery-item" href="'.esc_url($url).'" data-pswp-type="video" data-caption="'.esc_attr($title).'" aria-label="'.esc_attr($label.': '.$title).'">'.$image.'<span><span aria-hidden="true">&#9654;</span> '.esc_html($label).'</span></a></div>';
    }
    public static function referrer($html,$url){
        if(!Theme::config()['modules']['video']||!self::embed_url($url)||str_contains($html,'referrerpolicy='))return $html;
        return preg_replace('/<iframe\b/i','<iframe referrerpolicy="strict-origin-when-cross-origin"',$html,1);
    }
}
