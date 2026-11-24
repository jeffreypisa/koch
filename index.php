<?php
use Blanco\Theme;
use Timber\Timber;
if (!class_exists(Theme::class)) { status_header(503); wp_die('Installeer de Blanco-afhankelijkheden met Composer.'); }
if (is_404()) {
    Theme::render('404.twig');
} elseif (is_page('ons-team') && post_type_exists('koch_team')) {
    Theme::render('archive.twig', Blanco\Archive::context('koch_team'));
} elseif (is_singular()) {
    $post = Timber::get_post();
    Theme::render(is_page() ? 'page.twig' : 'single.twig', ['post' => $post, 'sections' => post_password_required() ? [] : Theme::sections(get_queried_object_id())]);
} else {
    try {
        $context = Blanco\Archive::context();
    } catch (\InvalidArgumentException $error) {
        // A newly registered type needs explicit archive configuration, not a fatal error.
        global $wp_query;
        $wp_query->set_404();
        status_header(404);
        nocache_headers();
        Theme::render('404.twig');
        return;
    }
    Theme::render('archive.twig', $context);
}
