<?php
use Timber\Site;
use Timber\Timber;
use Twig\TwigFunction;

class Components_Icon extends Site {
    public function __construct() {
        add_filter('timber/twig', [$this, 'add_to_twig']);
        parent::__construct();
    }

    public function add_to_twig($twig) {
        $twig->addFunction(new TwigFunction('icon', [$this, 'render_icon'], ['is_safe'=>['html']]));
        return $twig;
    }

    public function render_icon($args = []) {
        if (is_string($args)) {
            $args = ['icon' => $args];
        }

        $defaults = [
            'icon' => 'check',
            'style' => 'solid',
            'library' => 'fontawesome',
            'class' => '',
            'icon_wrapper_height' => 20,
            'icon_wrapper_width' => 20,
            'icon_wrapper_class' => '',
            'title' => '',
            'url' => '',
            'title_position' => 'right',
            'title_level' => 'span',
            'title_class' => '',
            'icon_class' => '',
            'gap' => 10,
            'target' => 'self',
            'color_primary' => '',
            'color_secondary' => ''
        ];

        $settings = array_merge($defaults, $args);

        $presentation = [];
        $uploaded = ($presentation['bron'] ?? '') === 'upload';

        if (!$uploaded && empty($settings['icon'])) {
            return null;
        }

        $icon = sanitize_title_with_dashes((string) $settings['icon']);
        $style = sanitize_file_name((string) $settings['style']);

        if (!$uploaded && $icon === '') {
            return null;
        }

        $style_to_prefix = [
            'solid' => 'fa-solid',
            'regular' => 'fa-regular',
            'light' => 'fa-light',
            'thin' => 'fa-thin',
            'duotone' => 'fa-duotone fad',
            'brands' => 'fa-brands',
            'sharp-solid' => 'fa-sharp fa-solid',
            'sharp-regular' => 'fa-sharp fa-regular',
            'sharp-light' => 'fa-sharp fa-light',
            'sharp-thin' => 'fa-sharp fa-thin',
        ];

        if (!isset($style_to_prefix[$style])) {
            $style = 'solid';
        }

        $fa_style_class = $style_to_prefix[$style];
        $fa_icon_class = 'fa-' . $icon;
        $icon_class = trim($settings['icon_class']);
        $color_primary = sanitize_text_field($settings['color_primary']);
        $color_secondary = sanitize_text_field($settings['color_secondary']);
        $style_attr = '';
        if ($presentation) {
            $style_attr .= 'font-size:' . $presentation['grootte'] . 'px;';
        }
        if ($color_primary !== '') {
            $style_attr .= '--fa-primary-color:' . $color_primary . ';';
        }
        if ($color_secondary !== '') {
            $style_attr .= '--fa-secondary-color:' . $color_secondary . ';';
        }

        $fa_classes = trim('fa ' . $fa_style_class . ' ' . $fa_icon_class . ' ' . $icon_class);
        $icon_style_attr = $style_attr !== '' ? ' style="' . esc_attr($style_attr) . '"' : '';
        $icon_html = '<i class="' . esc_attr($fa_classes) . '"' . $icon_style_attr . ' aria-hidden="true"></i>';
        if ($uploaded) {
            $attachment = $presentation['upload'];
            $attachment_id = is_array($attachment) ? (int) ($attachment['ID'] ?? 0) : (int) $attachment;
            $image_url = wp_get_attachment_url($attachment_id);
            if (!$image_url || !str_starts_with((string) get_post_mime_type($attachment_id), 'image/')) { return null; }
            $size = $presentation['grootte'];
            $icon_html = '<img src="' . esc_url($image_url) . '" alt="" aria-hidden="true" width="' . $size . '" height="' . $size . '" class="d-inline-block flex-shrink-0 object-fit-contain" style="width:' . $size . 'px;height:' . $size . 'px;">';
        }

        $gap = $settings['gap'];
        if (is_numeric($gap)) {
            $gap .= 'px';
        } else {
            $gap = sanitize_text_field($gap);
        }

        $allowed_targets = ['self', 'blank'];
        $target = in_array($settings['target'], $allowed_targets, true) ? '_' . $settings['target'] : '_self';

        $title = sanitize_text_field($settings['title']);
        $url = esc_url_raw($settings['url']);
        $allowed_positions = ['left', 'right', 'top', 'bottom'];
        $title_position = in_array($settings['title_position'], $allowed_positions, true) ? $settings['title_position'] : 'right';
        $allowed_levels = ['span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
        $title_level = in_array($settings['title_level'], $allowed_levels, true) ? $settings['title_level'] : 'span';
        $title_class = sanitize_text_field($settings['title_class']);

        $context = [
            'icon_html' => $icon_html,
            'class' => trim($settings['class']),
            'title' => $title,
            'url' => $url,
            'title_position' => $title_position,
            'title_level' => $title_level,
            'title_class' => $title_class,
            'gap' => $gap,
            'target' => $target
        ];

        return Timber::compile('icon/icon.twig', $context);
    }
}
