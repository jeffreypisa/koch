<?php
/** Read-only local installer preflight; no theme or option writes. */
if (!defined('WP_CLI') || !WP_CLI) throw new RuntimeException('CLI only.');
require_once ABSPATH.'wp-admin/includes/plugin.php';
global $wpdb;
$storage=hash('sha256',(string)$wpdb->get_var("SELECT CONCAT(@@hostname,':',@@port)").'|'.DB_NAME.'|'.$wpdb->prefix);
$plugins=[];
foreach(get_plugins() as $file=>$data){
    $slug=str_contains($file,'/')?explode('/',$file)[0]:basename($file,'.php');
    $plugins[$slug]=['file'=>$file,'version'=>$data['Version'],'active'=>is_plugin_active($file)];
}
echo 'BLANCO_START_JSON:'.wp_json_encode([
    'url'=>home_url('/'),'wp_path'=>ABSPATH,'themes_dir'=>get_theme_root(),
    'storage_fingerprint'=>$storage,'multisite'=>is_multisite(),'plugins'=>$plugins,'stylesheet'=>get_option('stylesheet'),
])."\n";
