<?php
namespace Blanco;
use Timber\Timber;
use Twig\TwigFunction;
use Twig\TwigFilter;
final class Components {
    public function __construct() {
        require_once get_template_directory() . '/components/library/shared/InviewAnimationOptions.php';
        foreach (['Heading','Text','Accordion'] as $class) {
            require_once get_template_directory() . '/components/library/' . strtolower($class) . '/' . $class . '.php';
            $name = 'Components_' . $class; new $name();
        }
        add_filter('timber/twig', static function ($twig) {
            $twig->addFilter(new TwigFilter('pll', static fn($text) => blanco_translate((string)$text)));
            $twig->addFilter(new TwigFilter('wp_url', static fn($url) => esc_url_raw(html_entity_decode((string)$url, ENT_QUOTES | ENT_HTML5, 'UTF-8'))));
            $twig->addFunction(new TwigFunction('button', [self::class,'button']));
            $twig->addFunction(new TwigFunction('image', [self::class,'image']));
            $twig->addFunction(new TwigFunction('swiper', [self::class,'swiper']));
            return $twig;
        });
    }
    public static function button($link, $options = []): string {
        if (!is_array($link) || empty($link['url'])) return '';
        $link['url'] = esc_url_raw($link['url']);
        if (!$link['url']) return '';
        if (is_string($options)) $options = ['style' => $options];
        $style = in_array($options['style'] ?? '', ['text','primary','outline-primary','dark','outline-dark','light','outline-light','secondary','outline-secondary'], true) ? $options['style'] : 'primary';
        return Timber::compile('button.twig', ['link' => $link, 'style' => $style, 'stretched' => !empty($options['stretched'])]);
    }
    public static function image($image, array $options = []): string {
        $id = is_array($image) ? ($image['ID'] ?? $image['id'] ?? 0) : (is_object($image) ? ($image->ID ?? 0) : $image);
        if (!is_numeric($id) || !$id) return '';
        $attrs = ['class' => trim('img-fluid '.($options['class'] ?? 'w-100')), 'loading' => 'lazy', 'decoding' => 'async'];
        if (!empty($options['eager'])) { $attrs['loading'] = 'eager'; $attrs['fetchpriority'] = 'high'; }
        if (!empty($options['sizes'])) $attrs['sizes'] = $options['sizes'];
        if (Theme::config()['modules']['image_crops']) {
            $size = $options['size'] ?? 'blanco-card';
            $ratio = ($options['object_fit']??'cover')==='contain' ? 'natural' : ($options['ratio'] ?? (Theme::config()['image_size_ratios'][$size] ?? 'natural'));
            $media = \BlancoImageCrops::presentation((int)$id, $ratio, 'full');
            if ($media) $attrs = array_merge($attrs, ['src'=>$media['url'], 'width'=>$media['width'], 'height'=>$media['height'], 'srcset'=>$media['srcset'], 'sizes'=>$options['sizes']??($size==='blanco-card'?'(min-width: 1200px) 420px, (min-width: 768px) 50vw, 100vw':'(min-width: 1400px) 1320px, 100vw')]);
        }
        if(($options['object_fit']??'cover')!=='contain'){
            $size=$options['size']??'blanco-card';
            $ratio=\BlancoImageRatios::definitions()[$options['ratio']??(Theme::config()['image_size_ratios'][$size]??'natural')]??null;
            if($ratio)$attrs['style']='aspect-ratio:'.$ratio['w'].'/'.$ratio['h'].';object-fit:cover;';
        }
        // WordPress supplies escaped alt text, width/height and responsive srcset.
        $fit=($options['object_fit']??'cover')==='contain'?'contain':'cover';
        if($fit==='contain'){
            $attrs['class'].=' object-fit-contain';
            $ratio=(\BlancoImageRatios::definitions()[$options['ratio']??'natural']??null);
            if($ratio)$attrs['style']='aspect-ratio:'.$ratio['w'].'/'.$ratio['h'].';object-fit:contain;';
        }
        if (get_post_mime_type((int)$id) === 'image/svg+xml') {
            $dimensions = \BlancoSvgUploads::dimensions(get_attached_file((int)$id));
            $attrs = array_merge($attrs, $dimensions);
            // SVG scales from one source. Preserve its measured ratio for uncropped illustrations.
            unset($attrs['srcset'], $attrs['sizes']);
            if ($fit === 'contain' && $dimensions && !isset($attrs['style'])) {
                $attrs['style'] = 'aspect-ratio:'.$dimensions['width'].'/'.$dimensions['height'].';';
            }
        }
        $html=wp_get_attachment_image((int)$id, $options['size'] ?? 'blanco-card', false, $attrs) ?: '';
        if(!$html)return '';
        // A real art-directed mobile crop uses the same focus/crop chain as the fallback image.
        $mobile_size=(string)($options['mobile_size']??'');
        $mobile_ratio=Theme::config()['image_size_ratios'][$mobile_size]??null;
        if($mobile_ratio){
            $mobile=Theme::config()['modules']['image_crops'] ? \BlancoImageCrops::presentation((int)$id,$mobile_ratio,'full') : null;
            $fallback=wp_get_attachment_image_src((int)$id,$mobile_size);
            $srcset=$mobile['srcset']??wp_get_attachment_image_srcset((int)$id,$mobile_size);
            $url=$mobile['url']??($fallback[0]??'');
            if($url)$html='<picture><source media="(max-width: 767.98px)" srcset="'.esc_attr($srcset?:$url).'" sizes="100vw" width="'.(int)($mobile['width']??$fallback[1]??0).'" height="'.(int)($mobile['height']??$fallback[2]??0).'">'.$html.'</picture>';
        }
        if(!empty($options['popup'])){
            $title=trim((string)get_post_meta((int)$id,'_wp_attachment_image_alt',true)) ?: get_the_title((int)$id);
            $full=wp_get_attachment_image_src((int)$id,'full');
            $dimensions=$full&&$full[1]>0&&$full[2]>0?' data-pswp-width="'.(int)$full[1].'" data-pswp-height="'.(int)$full[2].'"':'';
            $html='<div class="js-lightgallery" data-lightbox-enabled="1"><a class="js-gallery-item d-block" href="'.esc_url($full[0]??wp_get_attachment_url((int)$id)).'"'.$dimensions.' aria-label="'.esc_attr('Vergroot afbeelding: '.$title).'">'.$html.'</a></div>';
        }
        if(!empty($options['show_caption'])){
            $caption=wp_get_attachment_caption((int)$id);
            $align=($options['caption_position']??'below-left')==='below-right'?' text-end':'';
            $html='<figure class="figure d-block">'.$html.($caption?'<figcaption class="figure-caption mt-2'.$align.'">'.esc_html($caption).'</figcaption>':'').'</figure>';
        }
        return $html;
    }
    public static function swiper($items, array $options = [], string $template = 'card.twig', array $item_context = []): string {
        if ($items instanceof \Traversable) $items = iterator_to_array($items);
        if (!is_array($items) || !$items) return '';
        $id = wp_unique_id('blanco-slider-');
        $settings = array_replace_recursive([
            'slidesPerView' => 1, 'spaceBetween' => 24, 'loop' => false, 'speed' => 500,
            'arrows' => 'desktop', 'desktopArrows' => true, 'dots' => 'mobile', 'desktopDots' => false, 'mobileOnly'=>false,
            'breakpoints' => [768 => ['slidesPerView' => 2], 1200 => ['slidesPerView' => 3]],
        ], $options);
        foreach(['arrows','dots'] as $control){
            $desktop='desktop'.ucfirst($control);$value=$options[$control]??$settings[$control];
            if(is_bool($value)){$settings[$control]=$value;$settings[$desktop]=(bool)($options[$desktop]??$value);}
            else {$settings[$control]=in_array((string)$value,['1','mobile'],true);$settings[$desktop]=in_array((string)$value,['1','desktop'],true);}
        }
        if(!empty($settings['mobileOnly'])){
            $settings['loop']=false;
            $settings['breakpoints'][768]=array_replace($settings['breakpoints'][768]??[],['enabled'=>false]);
            foreach($settings['breakpoints'] as $width=>&$point)if((int)$width>=768)$point['enabled']=false;
            unset($point);
        }
        return Timber::compile('slider.twig', ['items' => $items, 'settings' => $settings, 'slider_id' => $id, 'item_template' => $template, 'item_context'=>$item_context]);
    }
}
