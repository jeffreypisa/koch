<?php
use Emonks\Websitebeheer\Workspace;
$checks=0;$users=[];$old=get_current_user_id();
$check=static function($ok,$name)use(&$checks){if(!$ok)throw new RuntimeException($name);$checks++;};
try {
 foreach(['administrator','editor','subscriber'] as $role){$id=wp_insert_user(['user_login'=>'blanco_help_'.wp_generate_password(9,false),'user_pass'=>wp_generate_password(32),'role'=>$role]);if(is_wp_error($id))throw new RuntimeException($id->get_error_message());$users[$role]=$id;}
 foreach(['administrator','editor'] as $role){
  wp_set_current_user($users[$role]);
  $check(Workspace::allowed(),'Dashboard access '.$role);
  $check(!isset(Workspace::types()['post']),'No standard posts '.$role);
  $guides=Workspace::guides();
  $check(isset($guides['websitegegevens'],$guides['afbeeldingen'],$guides['paginas']),'Relevant guides '.$role);
  $check(!isset($guides['sjablonen']),'Disabled template module hidden '.$role);
  $copy=wp_json_encode($guides,JSON_UNESCAPED_UNICODE);
  $check(str_contains($copy,'Website-inhoud → Geschiedenis')&&!str_contains($copy,'Standaard van de website'),'Available history and no design settings '.$role);
  $actions=Workspace::actions();$urls=array_column($actions,'url');
  $check(in_array(admin_url('admin.php?page=blanco-content'),$urls,true),'Central content dashboard link '.$role);
  $links=Workspace::guide_actions('websitegegevens');
  $check(in_array(admin_url('admin.php?page=blanco-content'),array_column($links,'url'),true),'Central content guide link '.$role);
  ob_start();(new Workspace())->dashboard();$html=ob_get_clean();
  $check(str_contains($html,'Websitegegevens aanpassen')&&str_contains($html,'Snel aanpassen'),'Real dashboard render '.$role);
 }
 wp_set_current_user($users['subscriber']);
 $check(!Workspace::allowed() && Workspace::actions()===[],'Subscriber receives no dashboard actions');
 $check(!isset(Workspace::guides()['websitegegevens']),'Subscriber receives no protected content guide');
 wp_set_current_user($users['administrator']);
 $enabled=static function($config){$config['modules']['templates']=true;return $config;};
 add_filter('blanco_config',$enabled);
 $check(isset(Workspace::guides()['sjablonen']),'Template help follows module activation');
 remove_filter('blanco_config',$enabled);
 echo "Blanco Websitebeheer: $checks checks passed.\n";
}finally{
 require_once ABSPATH.'wp-admin/includes/user.php';foreach($users as $id)wp_delete_user($id);wp_set_current_user($old);
}
