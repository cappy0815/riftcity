#!/bin/sh
# Baut index.html aus den Quellteilen
cd "$(dirname "$0")"
{ cat src/head.html; echo '<script type="module">'; cat src/a_core.js src/b_world.js src/b2_cars.js src/c_city.js src/c2_boutique.js src/d_physics.js src/e_game.js src/i_people.js src/i1_mhlift.js src/i2_mh.js src/f_hud.js src/h_ward.js src/j_npc.js src/k_side.js src/l_sungate.js src/m_home.js src/m2_sofa.js src/n_tests.js src/o_fun.js src/p_district.js src/p2_valley.js src/p3_pjobs.js src/p4_harbor.js src/q2_estate.js src/q_detail.js src/q3_outer.js src/r_secrets.js src/s_scooter.js src/t_duo.js src/u_net.js src/v_phone.js src/v2_help.js src/v3_ask.js src/x_heist.js src/x_cars.js src/x2_dealer.js src/x3_jobs.js src/y_logo.js src/y_burger.js src/y2_broscoot.js src/y_tower.js src/y_sky.js src/y_dogs.js src/y_animals.js src/y_mhtest.js src/z_power.js src/w_version.js src/g_main.js; echo '</script>'; echo '</body>'; echo '</html>'; } > index.html
echo "index.html: $(wc -c < index.html) Bytes"
# Versionsdatei für den Update-Hinweis lokaler Kopien
v=$(sed -n "s/^const VERSION = '\(.*\)';/\1/p" src/w_version.js); printf '{"version":"%s"}\n' "$v" > version.json
