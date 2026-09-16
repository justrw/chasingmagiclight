<?php
namespace Grav\Theme;

// Child theme of Quark2: reuse its Twig functions (q2_mix_white/q2_mix_alpha)
// and event hooks so every non-custom page (typography, blog, error, etc.)
// keeps rendering exactly as it did under quark2.
class Cml extends Quark2
{
}
