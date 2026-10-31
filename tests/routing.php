<?php
/** Unconfigured archives must fail closed with a real 404, without hiding unrelated errors. */
$_SERVER['SERVER_NAME']=wp_parse_url(home_url(),PHP_URL_HOST);
$old_query=$GLOBALS['wp_query'];$old_main=$GLOBALS['wp_the_query'];$old_uri=$_SERVER['REQUEST_URI']??null;$status=0;
$header=static function($line,$code)use(&$status){$status=$code;return $line;};add_filter('status_header',$header,10,2);
register_post_type('blanco_route_test',['public'=>true,'has_archive'=>true]);
try{
 $query=new WP_Query();$GLOBALS['wp_query']=$GLOBALS['wp_the_query']=$query;$_SERVER['REQUEST_URI']='/blanco_route_test/';
 $query->query(['post_type'=>'blanco_route_test']);
 ob_start();require get_template_directory().'/index.php';$html=ob_get_clean();
 if($status!==404||!is_404()||!str_contains($html,'Pagina niet gevonden'))throw new RuntimeException('Unconfigured archive must render the normal 404.');
 echo "Routing: unconfigured archive returns 404 without a fatal error.\n";
}finally{
 $GLOBALS['wp_query']=$old_query;$GLOBALS['wp_the_query']=$old_main;
 if($old_uri===null)unset($_SERVER['REQUEST_URI']);else $_SERVER['REQUEST_URI']=$old_uri;
 remove_filter('status_header',$header,10);unregister_post_type('blanco_route_test');
}
