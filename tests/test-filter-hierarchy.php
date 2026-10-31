<?php
// Run with wp eval-file tests/test-filter-hierarchy.php. Temporary fixtures are removed in finally.
$check = static function ($ok, $message) { if (!$ok) throw new RuntimeException($message); };
$posts = []; $terms = [];
register_post_type('filter_regression', ['public'=>true]);
register_taxonomy('filter_regression_group', 'filter_regression', ['hierarchical'=>true,'public'=>true]);
try {
    foreach (['Parent'=>0, 'Child'=>0, 'Other'=>0] as $label=>$unused) {
        $term = wp_insert_term('Filter test '.$label.' '.uniqid(), 'filter_regression_group', ['parent'=>$label==='Child' ? $terms['Parent'] : 0]);
        $check(!is_wp_error($term), 'Term creation failed'); $terms[$label] = $term['term_id'];
    }
    foreach (['Parent','Child','Other','Private'] as $label) {
        $id=wp_insert_post(['post_type'=>'filter_regression','post_title'=>'Filter regression '.$label,'post_status'=>$label==='Private' ? 'private' : 'publish']);
        $posts[]=$id;
        $group=$label==='Private' ? 'Child' : $label;
        wp_set_object_terms($id, [$terms[$group]], 'filter_regression_group');
        update_post_meta($id,'filter_relationship', [strval($terms[$group])]);
    }
    $tree=[['value'=>$terms['Parent'],'children'=>[['value'=>$terms['Child'],'children'=>[]]]],['value'=>$terms['Other'],'children'=>[]]];
    $parent=get_term($terms['Parent'])->slug; $child=get_term($terms['Child'])->slug; $other=get_term($terms['Other'])->slug;
    $query = static fn($filters)=>new WP_Query(array_merge(['post_type'=>'filter_regression','post_status'=>'publish'],Components_Filter::build_query_from_filters($filters)));
    $taxonomy=['name'=>'filter_regression_group','source'=>'taxonomy','type'=>'checkbox'];
    foreach ([ [[$parent],2], [[$parent,$child],1], [[$parent,$child,$other],2], [[],3] ] as [$value,$expected]) {
        $check($query([array_merge($taxonomy,['value'=>$value])])->found_posts===$expected,'Taxonomy refinement mismatch');
    }
    $relationship=['name'=>'filter_relationship','source'=>'acf_relationship','type'=>'checkbox','refine_hierarchy'=>true,'options_tree'=>$tree,'options'=>['Parent'=>$terms['Parent'],'Child'=>$terms['Child']]];
    foreach ([[[$terms['Parent']],2],[[$terms['Parent'],$terms['Child']],1],[[$terms['Parent'],$terms['Child'],$terms['Other']],2]] as [$value,$expected]) {
        $check($query([array_merge($relationship,['value'=>$value])])->found_posts===$expected,'Relationship refinement mismatch');
    }
    $counts=Components_Filter::get_option_counts(['groups'=>$relationship],'groups',['post_type'=>'filter_regression']);
    $check($counts[$terms['Parent']]===2 && $counts[$terms['Child']]===1,'Counts included private content or omitted descendants');
    $html=Timber\Timber::compile('filter/filter.twig',array_merge($relationship,['options_tree'=>$tree,'show_option_counts'=>true,'option_counts'=>$counts,'value'=>[$terms['Child']]]));
    $check(str_contains($html,'data-filter-branch-toggle') && str_contains($html,'data-hide-zero-counts="true"'),'Missing branch or zero-count controls');
    echo "PASS: taxonomy and relationship refinement, independent branches, reset, published-only counts, Twig controls.\n";
} finally {
    foreach ($posts as $id) wp_delete_post($id,true);
    foreach ($terms as $id) wp_delete_term($id,'filter_regression_group');
    unregister_taxonomy('filter_regression_group'); unregister_post_type('filter_regression');
}
