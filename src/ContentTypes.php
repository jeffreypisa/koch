<?php
namespace Blanco;

final class ContentTypes {
    public function __construct() {
        add_action('init', static function (): void {
            $config = require get_template_directory() . '/config/content-types.php';

            foreach ($config['post_types'] as $name => $args) {
                if (!post_type_exists($name)) {
                    register_post_type($name, $args);
                }
            }

            foreach ($config['taxonomies'] as $name => $definition) {
                if (!taxonomy_exists($name)) {
                    register_taxonomy($name, $definition['post_types'], $definition['args']);
                }
            }
        });
    }
}
