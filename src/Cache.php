<?php
namespace Blanco;
/** Coalesce shared-content invalidation until all ACF and history writes have finished. */
final class Cache {
    private static bool $queued=false;
    public function __construct(){
        foreach(['acf/save_post','save_post'] as $hook)add_action($hook,static function($id){
            if(is_numeric($id) && ((int)$id===WebsiteContent::id() || get_post_type($id)===\BlancoSectionLibrary::TYPE)) self::queue();
        },100);
    }
    public static function queue(): void {
        if(self::$queued)return;
        self::$queued=true;
        add_action('shutdown',[self::class,'flush'],100);
    }
    public static function flush(): void {
        if(!self::$queued)return;
        self::$queued=false;
        if(function_exists('sg_cachepress_purge_cache')) sg_cachepress_purge_cache();
        do_action('blanco/shared_content_cache_purged');
    }
}
