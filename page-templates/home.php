<?php /* Template Name: Home */ 

$video = get_field('video');
$vpost = get_field('video_poster');
$btitle = get_field('banner_title');
$ititle = get_field('intro_title');
$itext = get_field('intro_text');
$ctitle = get_field('connector_title');
$name = get_field('name') ;
$title = get_field('title');
$desc = get_field('description');
$email = get_field('email');
$phone = get_field('phone');
$link = get_field('linkedin');
$pic = get_field('profile_image');

get_header(); ?>

<section id="mainbanner" class="video-banner">
  <!-- Background video -->
  <video autoplay muted loop playsinline class="background-video" poster="<?=$vpost?>" onplay="this.playbackRate = 0.2;">
    <source src="<?=$video;?>" type="video/mp4">
    Your browser does not support the video tag.
  </video>

  <!-- Foreground content -->
  <div class="container">
    <h1><?=$btitle;?></h1>
    <div class="finder">
     <div class="fsearch">
  <input type="text" id="country-search" placeholder="COUNTRY NAME" autocomplete="off">
  <div class="magnificz" id="country-search-icon">
    <img src="/wp-content/uploads/2024/12/Icon-map-search.svg" alt="">
  </div>
  <ul class="country-search-results" id="country-search-results"></ul>
</div>
      <div class="destfind">
        <a href="/destinations">VIEW DESTINATIONS</a>
      </div>
    </div>
  </div>
</section>

<section id="countrygrid">
    <div class="hmintro">
        <h1><?= esc_html($ititle); ?></h1>
        <p><?= $itext; ?></p>
    </div>

    <?php
    // Get specific country categories sorted alphabetically
    $custom_order = array(10, 8, 11, 12, 13, 16, 14, 15);
    $categories = get_terms(array(
        'taxonomy'   => 'country-category',
        'hide_empty' => false,
        'include'    => $custom_order,
        'orderby'    => 'name',
        'order'      => 'ASC',
    ));

    if ($categories && !is_wp_error($categories)) :
        $region_settings = get_field('region_settings', 'options');
        $region_lookup = array();

        // Build a lookup array for quick matching
        if ($region_settings) {
            foreach ($region_settings as $setting) {
                if (isset($setting['region']) && isset($setting['number_of_countries'])) {
                    $region_lookup[$setting['region']] = intval($setting['number_of_countries']);
                }
            }
        }

        echo "<!-- Region lookup array: " . print_r($region_lookup, true) . " -->";
    ?>
    <div class="countrygrid">
        <?php foreach ($categories as $category) :
            $cat_slug  = esc_html($category->slug);
            $cat_count = isset($region_lookup[$cat_slug]) ? $region_lookup[$cat_slug] : 0;

            echo "<!-- Slug: '{$cat_slug}' | Count from lookup: {$cat_count} -->";

            // Only proceed if we have a count
            if ($cat_count > 0) :
                // Get one random 'country' post from this taxonomy term
                $random_post = get_posts(array(
                    'post_type'      => 'country',
                    'posts_per_page' => 1,
                    'orderby'        => 'rand',
                    'tax_query'      => array(
                        array(
                            'taxonomy' => 'country-category',
                            'field'    => 'term_id',
                            'terms'    => $category->term_id,
                        ),
                    ),
                ));

                // Default image fallback
                $image_url = '/wp-content/uploads/default-country.jpg';

                if (!empty($random_post)) {
                    $post_id   = $random_post[0]->ID;
                    $alt_thumb = get_field('alter_thumbnail', $post_id);

                    if ($alt_thumb) {
                        // Handles both Image URL and Image Array return formats in ACF
                        $image_url = is_array($alt_thumb) ? $alt_thumb['url'] : $alt_thumb;
                    } elseif (has_post_thumbnail($post_id)) {
                        $thumb_url = get_the_post_thumbnail_url($post_id, 'large');
                        if ($thumb_url) {
                            $image_url = $thumb_url;
                        }
                    }
                }

                // Category details
                $cat_name = esc_html($category->name);
                $catlimit = 170;
                $cat_desc = esc_html(wp_html_excerpt($category->description, $catlimit, '...'));
                $cat_link = esc_url(get_term_link($category));
                $cat_link = str_replace('/country-category/', '/', $cat_link);
        ?>
            <a href="<?php echo $cat_link; ?>"
               class="card-link"
               aria-label="Explore <?php echo $cat_name; ?>">
                <div class="card">
                    <img src="<?php echo esc_url($image_url); ?>" alt="<?php echo $cat_name; ?>">
                    <h3><?php echo $cat_name; ?></h3>
                    <?php if ($cat_desc) : ?>
                        <p><?php echo $cat_desc; ?></p>
                    <?php endif; ?>
                    <span class="card-cta">
                        Explore <?php echo $cat_count; ?> local DMC<?php echo ($cat_count !== 1) ? 's' : ''; ?>
                    </span>
                </div>
            </a>
        <?php
            endif;
        endforeach; ?>
    </div>
    <?php endif; ?>
</section>

<section id="testimonials">
    <div class="tflex">
        <div class="testholster">
            <h2>TESTIMONIALS</h2>

            <?php
            $argsx = array(
                'post_type'      => 'testimonials',
                'posts_per_page' => -1,
                'testimonial-category'  => 'home-page',
                'post_status'    => 'publish',
            );

            $testimonials_query = new WP_Query( $argsx );

            if ( $testimonials_query->have_posts() ) : ?>
                
                <div class="testimonialslider">
                    <?php while ( $testimonials_query->have_posts() ) : $testimonials_query->the_post(); ?>
                        <div>
                            <div class="testo">
                                <div><?php the_content(); ?></div>
                                <p><?php the_title(); ?></p>
                            </div>
                        </div>
                    <?php endwhile; ?>
                </div>

                <?php wp_reset_postdata(); ?>
            <?php endif; ?>
        </div>

        <div class="newsigner">
            <h4>Sign Up to Our Newsletter</h4>
            <p>Join Over 40k Travel Professionals</p>
            <?php echo do_shortcode('[contact-form-7 id="9946b48" title="Newsletter_home"]'); ?>
        </div>
    </div>
</section>

<section id="connector">
    <h2><?=$ctitle?></h2>
    <div class="connect">
        <div class="cpic">
            <img src="<?=$pic?>" alt="">
        </div>
        <div class="cinfo">
            <p class="cname"><?=$name?></p>
            <p class="ctitle"><?=$title?></p>
            <p class="cdesc"><?=$desc?></p>
            <div class="ccontact">
                <a href="mailto:<?=$email?>">EMAIL</a>
                <a href="<?=$link?>" target="_blank">LINKEDIN</a>
            </div>
        </div>
    </div>
</section>

<section id="blogitems">
    <div class="titlebanner">
    <h2>LATEST NEWS</h2>
     <a href="/news-events/" class="seemore desk">SEE MORE</a>
    </div>

    <?php
// Query the 4 latest posts from the "News" category
$news_query = new WP_Query(array(
    'post_type'      => 'post',
    'posts_per_page' => 4,
    'category_name'  => 'mainhome', // category slug, not name
    'orderby'        => 'date',
    'order'          => 'DESC',
));

if ($news_query->have_posts()) : ?>
    <div class="bgrid">
        <?php while ($news_query->have_posts()) : $news_query->the_post(); ?>
            <div class="bgcard">
				<!-- check-->
				<a href="<?php the_permalink(); ?>">
					<?php
				 $alt_thumb = get_field('alter_thumbnail');
    if ($alt_thumb) : ?>
        <img src="<?php echo esc_url($alt_thumb); ?>" alt="<?php echo esc_attr(get_the_title()); ?>">
    <?php elseif (has_post_thumbnail()) : ?>
        <?php the_post_thumbnail('large', ['alt' => get_the_title()]); ?>
    <?php else : ?>
        <img src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/placeholder.jpg'); ?>" alt="Placeholder image">
    <?php endif; ?>
				</a>
                

                <h5><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h5>

                <p><?php echo wp_trim_words(get_the_excerpt(), 10, '...'); ?></p>
            </div>
        <?php endwhile; ?>
    </div>
    <?php wp_reset_postdata(); ?>
<?php else : ?>
    <p>No recent news found.</p>
<?php endif; ?>
 <a href="/news-events/" class="seemore mobs">SEE MORE</a>

</section>


<?php get_footer(); ?>
