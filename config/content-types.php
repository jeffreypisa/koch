<?php
$defaults = [
    'public' => true,
    'publicly_queryable' => true,
    'show_in_rest' => false,
    'supports' => ['title', 'editor', 'excerpt', 'thumbnail', 'revisions'],
    'capability_type' => 'post',
    'map_meta_cap' => true,
];

return [
    'post_types' => [
        'koch_kennis' => $defaults + [
            'labels' => [
                'name' => 'Kennisartikelen',
                'singular_name' => 'Kennisartikel',
                'add_new_item' => 'Kennisartikel toevoegen',
            ],
            'has_archive' => 'kennisoverzicht',
            'rewrite' => ['slug' => 'kennisoverzicht'],
            'menu_icon' => 'dashicons-media-document',
        ],
        'koch_team' => $defaults + [
            'labels' => [
                'name' => 'Teamleden',
                'singular_name' => 'Teamlid',
                'add_new_item' => 'Teamlid toevoegen',
            ],
            'has_archive' => false,
            'rewrite' => ['slug' => 'teamlid'],
            'menu_icon' => 'dashicons-groups',
        ],
    ],
    'taxonomies' => [
        'rechtsgebied' => [
            'post_types' => ['koch_kennis', 'koch_team'],
            'args' => [
                'labels' => ['name' => 'Rechtsgebieden', 'singular_name' => 'Rechtsgebied'],
                'public' => true,
                'hierarchical' => true,
                'show_admin_column' => true,
                'show_in_rest' => false,
                'rewrite' => ['slug' => 'kennis-rechtsgebied'],
            ],
        ],
    ],
];
