import type { ManagerMood, MentorId } from '../types';

/**
 * Generates expressive, recognizable vintage cartoon scholar portraits (head/bust + iconic props)
 * for all 12 scholars + the Dominant Pea token, framed in antique academic tarot / medallion style.
 */
export function renderTarotMotifSvg(motif: string, factionColor: string, isGolden: boolean): string {
  const accent = isGolden ? '#FDE68A' : '#E6C88C';
  const glow = isGolden ? '#F59E0B' : factionColor;
  const bgTop = isGolden ? '#4A300A' : '#182824';
  const bgBot = isGolden ? '#1C1104' : '#0B1311';
  const uid = `${motif}-${isGolden ? 'g' : 'n'}`;

  let artwork = '';
  switch (motif) {
    case 'compass_and_triangle':
      // Euclid: Wise Greek mathematician with curly silver beard, bronze headband, brass compass & golden triangle
      artwork = `
        <!-- Subtle geometric halo -->
        <polygon points="16,74 84,74 50,12" fill="${glow}" fill-opacity="0.18" stroke="${accent}" stroke-width="1" opacity="0.7"/>
        <circle cx="50" cy="44" r="29" fill="none" stroke="${accent}" stroke-width="0.8" stroke-dasharray="2 2.5" opacity="0.45"/>
        <!-- Toga shoulders -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#1E3A8A" stroke="#93C5FD" stroke-width="1.4"/>
        <path d="M30,63 Q50,74 68,64 L62,82 L36,82 Z" fill="#F8FAFC" opacity="0.9"/>
        <!-- Curly silver back hair -->
        <circle cx="31" cy="36" r="8" fill="#CBD5E1"/>
        <circle cx="69" cy="36" r="8" fill="#CBD5E1"/>
        <circle cx="35" cy="24" r="7.5" fill="#E2E8F0"/>
        <circle cx="65" cy="24" r="7.5" fill="#E2E8F0"/>
        <circle cx="50" cy="20" r="9" fill="#E2E8F0"/>
        <!-- Head -->
        <ellipse cx="50" cy="40" rx="16.5" ry="18" fill="#F7D3AE" stroke="#92400E" stroke-width="1.2"/>
        <!-- Golden headband -->
        <path d="M34,31 Q50,26 66,31" fill="none" stroke="#FBBF24" stroke-width="3"/>
        <!-- Wise eyes & brows -->
        <path d="M40,36 Q44,34 47,36" fill="none" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M53,36 Q56,34 60,36" fill="none" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="43.5" cy="40" r="2.2" fill="#1E293B"/><circle cx="44.3" cy="39.2" r="0.8" fill="#FFF"/>
        <circle cx="56.5" cy="40" r="2.2" fill="#1E293B"/><circle cx="57.3" cy="39.2" r="0.8" fill="#FFF"/>
        <!-- Flowing curly silver beard -->
        <path d="M34,44 Q33,62 50,67 Q67,62 66,44 Q59,51 50,50 Q41,51 34,44 Z" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.1"/>
        <path d="M44,50 Q50,54 56,50" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Brass drafting compass prop on right -->
        <path d="M79,26 L71,62 M79,26 L88,60" stroke="#FDE68A" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="79" cy="26" r="3" fill="#F59E0B" stroke="#451A03" stroke-width="1"/>
      `;
      break;

    case 'balance_scale_flask':
      // Lavoisier: 18th-century French chemist with powdered white periwig, emerald flask & balance scale
      artwork = `
        <!-- Brass balance beam behind -->
        <line x1="14" y1="24" x2="86" y2="24" stroke="${accent}" stroke-width="1.5" opacity="0.65"/>
        <circle cx="16" cy="34" r="5" fill="none" stroke="${accent}" stroke-width="1" opacity="0.6"/>
        <circle cx="84" cy="34" r="5" fill="none" stroke="${accent}" stroke-width="1" opacity="0.6"/>
        <!-- Emerald coat & white cravat -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#065F46" stroke="#6EE7B7" stroke-width="1.4"/>
        <path d="M44,62 L50,76 L56,62 Z" fill="#F8FAFC"/>
        <path d="M46,66 Q50,70 54,66" fill="none" stroke="#CBD5E1" stroke-width="1.4"/>
        <!-- Powdered 18th-c periwig curls -->
        <ellipse cx="32" cy="40" rx="7" ry="12" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1"/>
        <ellipse cx="68" cy="40" rx="7" ry="12" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1"/>
        <path d="M33,31 Q50,15 67,31 Q58,27 50,28 Q42,27 33,31 Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1"/>
        <!-- Face -->
        <ellipse cx="50" cy="42" rx="15" ry="17" fill="#FDE2C4" stroke="#92400E" stroke-width="1.2"/>
        <!-- Expressive eyes & clever smile -->
        <circle cx="44" cy="41" r="2.2" fill="#1E293B"/><circle cx="44.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="41" r="2.2" fill="#1E293B"/><circle cx="56.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="39" cy="46" r="2.2" fill="#FDA4AF" opacity="0.45"/>
        <circle cx="61" cy="46" r="2.2" fill="#FDA4AF" opacity="0.45"/>
        <path d="M45,50 Q50,54 55,50" fill="none" stroke="#78350F" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Glowing Erlenmeyer flask prop -->
        <path d="M74,48 L79,48 L85,68 Q85,72 80,72 L73,72 Q68,72 68,68 Z" fill="#10B981" stroke="#A7F3D0" stroke-width="1.3"/>
        <circle cx="76" cy="43" r="2" fill="#6EE7B7"/>
        <circle cx="80" cy="39" r="1.4" fill="#A7F3D0"/>
      `;
      break;

    case 'pea_pod_genetics':
      // Mendel: Friendly monk with round spectacles, gentle smile, dark habit & bright green pea pod
      artwork = `
        <!-- Punnett grid backdrop -->
        <rect x="14" y="12" width="24" height="24" rx="2" fill="none" stroke="${accent}" stroke-width="0.9" opacity="0.45"/>
        <line x1="26" y1="12" x2="26" y2="36" stroke="${accent}" stroke-width="0.8" opacity="0.45"/>
        <line x1="14" y1="24" x2="38" y2="24" stroke="${accent}" stroke-width="0.8" opacity="0.45"/>
        <!-- Monk robe -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#451A03" stroke="#D97706" stroke-width="1.4"/>
        <path d="M40,62 Q50,70 60,62" fill="none" stroke="#FDE68A" stroke-width="1.5"/>
        <!-- Head & warm tonsure hair -->
        <ellipse cx="50" cy="41" rx="16.5" ry="18" fill="#FDE0B6" stroke="#92400E" stroke-width="1.2"/>
        <path d="M33,38 Q33,27 38,26 L38,35 Z M67,38 Q67,27 62,26 L62,35 Z" fill="#78350F"/>
        <!-- Round wire-rim glasses -->
        <circle cx="43" cy="41" r="5.5" fill="#FFFBEB" fill-opacity="0.22" stroke="#FBBF24" stroke-width="1.5"/>
        <circle cx="57" cy="41" r="5.5" fill="#FFFBEB" fill-opacity="0.22" stroke="#FBBF24" stroke-width="1.5"/>
        <line x1="48.5" y1="41" x2="51.5" y2="41" stroke="#FBBF24" stroke-width="1.4"/>
        <circle cx="43" cy="41" r="2.1" fill="#1C1917"/><circle cx="43.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="57" cy="41" r="2.1" fill="#1C1917"/><circle cx="57.8" cy="40.2" r="0.8" fill="#FFF"/>
        <!-- Gentle smile -->
        <path d="M44,50 Q50,55 56,50" fill="none" stroke="#78350F" stroke-width="1.7" stroke-linecap="round"/>
        <!-- Pea pod held in front-right -->
        <path d="M58,69 Q74,51 90,57 Q82,76 58,69 Z" fill="#16A34A" stroke="#BBF7D0" stroke-width="1.3"/>
        <circle cx="69" cy="66" r="3.6" fill="#86EFAC"/>
        <circle cx="77" cy="63" r="3.8" fill="#FDE047"/>
        <circle cx="84" cy="61" r="3.2" fill="#86EFAC"/>
      `;
      break;

    case 'pea_sprout':
      // Dominant Pea: Super cute cartoon pea character with rosy cheeks & leafy sprout
      artwork = `
        <circle cx="50" cy="52" r="23" fill="#22C55E" stroke="#BBF7D0" stroke-width="2.2"/>
        <ellipse cx="42" cy="42" rx="6" ry="3.5" transform="rotate(-25 42 42)" fill="#86EFAC" opacity="0.65"/>
        <!-- Leafy sprout crown -->
        <path d="M50,29 Q50,12 67,12 Q64,26 50,29 Z" fill="#4ADE80" stroke="#14532D" stroke-width="1.4"/>
        <path d="M50,29 Q46,13 31,16 Q36,27 50,29 Z" fill="#16A34A" stroke="#14532D" stroke-width="1.4"/>
        <!-- Big shiny cartoon eyes -->
        <circle cx="42" cy="51" r="3.6" fill="#052E16"/><circle cx="43.3" cy="49.5" r="1.4" fill="#FFF"/>
        <circle cx="58" cy="51" r="3.6" fill="#052E16"/><circle cx="59.3" cy="49.5" r="1.4" fill="#FFF"/>
        <!-- Rosy cheeks & happy grin -->
        <ellipse cx="35" cy="56" rx="3.4" ry="2" fill="#FB7185" opacity="0.65"/>
        <ellipse cx="65" cy="56" rx="3.4" ry="2" fill="#FB7185" opacity="0.65"/>
        <path d="M44,58 Q50,65 56,58" fill="none" stroke="#052E16" stroke-width="2.2" stroke-linecap="round"/>
      `;
      break;

    case 'golden_coin_hand':
      // Adam Smith: 18th-century Scottish economist with curled powdered wig, burgundy coat & golden coin
      artwork = `
        <!-- Gleaming golden coin floating top-right -->
        <circle cx="80" cy="24" r="10.5" fill="#F59E0B" stroke="#FEF3C7" stroke-width="1.8"/>
        <text x="80" y="28.5" text-anchor="middle" fill="#451A03" font-size="12" font-weight="bold" font-family="serif">$</text>
        <!-- Burgundy coat & jabot -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#7C2D12" stroke="#FBBF24" stroke-width="1.4"/>
        <path d="M44,62 L50,77 L56,62 Z" fill="#FFFBEB"/>
        <!-- Curled Georgian wig -->
        <circle cx="32" cy="38" r="7.5" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>
        <circle cx="31" cy="47" r="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>
        <circle cx="68" cy="38" r="7.5" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>
        <circle cx="69" cy="47" r="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>
        <path d="M34,30 Q50,15 66,30 Q50,25 34,30 Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1"/>
        <!-- Face -->
        <ellipse cx="50" cy="42" rx="15" ry="17" fill="#FDE0B6" stroke="#92400E" stroke-width="1.2"/>
        <circle cx="44" cy="41" r="2.2" fill="#1C1917"/><circle cx="44.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="41" r="2.2" fill="#1C1917"/><circle cx="56.8" cy="40.2" r="0.8" fill="#FFF"/>
        <path d="M44,50 Q50,54 57,49" fill="none" stroke="#78350F" stroke-width="1.6" stroke-linecap="round"/>
      `;
      break;

    case 'prism_and_apple':
      // Newton: Long wavy Restoration hair, white collar, falling red apple & rainbow prism beam
      artwork = `
        <!-- Rainbow refraction beam -->
        <line x1="6" y1="30" x2="94" y2="18" stroke="#F87171" stroke-width="1.8" opacity="0.65"/>
        <line x1="6" y1="33" x2="94" y2="25" stroke="#FACC15" stroke-width="1.8" opacity="0.65"/>
        <line x1="6" y1="36" x2="94" y2="32" stroke="#34D399" stroke-width="1.8" opacity="0.65"/>
        <line x1="6" y1="39" x2="94" y2="39" stroke="#60A5FA" stroke-width="1.8" opacity="0.65"/>
        <!-- Scholarly coat -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#4C1D95" stroke="#C4B5FD" stroke-width="1.4"/>
        <polygon points="43,62 50,74 57,62" fill="#F8FAFC"/>
        <!-- Long wavy Restoration hair -->
        <path d="M27,59 Q23,32 34,21 Q50,13 66,21 Q77,32 73,59 Q67,65 62,56 L62,36 Q50,27 38,36 L38,56 Q33,65 27,59 Z" fill="#D6D3D1" stroke="#78716C" stroke-width="1.2"/>
        <!-- Face -->
        <ellipse cx="50" cy="42" rx="14.5" ry="16.5" fill="#FDE2C4" stroke="#92400E" stroke-width="1.2"/>
        <!-- Intense curious eyes -->
        <path d="M40,37 L47,38.5 M60,37 L53,38.5" stroke="#57534E" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="44" cy="42" r="2.2" fill="#1E1B4B"/><circle cx="44.8" cy="41.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="42" r="2.2" fill="#1E1B4B"/><circle cx="56.8" cy="41.2" r="0.8" fill="#FFF"/>
        <path d="M46,50 Q50,52 54,50" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Red falling apple -->
        <circle cx="81" cy="57" r="7.5" fill="#DC2626" stroke="#FCA5A5" stroke-width="1.2"/>
        <path d="M81,49.5 Q83,44 87,46" fill="none" stroke="#86EFAC" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="78.5" cy="54.5" r="1.8" fill="#FCA5A5" opacity="0.7"/>
      `;
      break;

    case 'glowing_radium_vial':
      // Marie Curie: Dark swept-up bun, high-collar lab dress, glowing green radium vial & atomic rings
      artwork = `
        <!-- Atomic orbital aura -->
        <ellipse cx="50" cy="42" rx="34" ry="11" transform="rotate(-22 50 42)" fill="none" stroke="#34D399" stroke-width="1" opacity="0.55"/>
        <ellipse cx="50" cy="42" rx="34" ry="11" transform="rotate(22 50 42)" fill="none" stroke="#34D399" stroke-width="1" opacity="0.55"/>
        <!-- High-collar dark lab dress -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#0F172A" stroke="#34D399" stroke-width="1.4"/>
        <rect x="44" y="57" width="12" height="8" rx="3" fill="#1E293B" stroke="#94A3B8" stroke-width="1"/>
        <!-- Top hair bun -->
        <circle cx="50" cy="17" r="8" fill="#292524" stroke="#57534E" stroke-width="1"/>
        <!-- Swept hair -->
        <path d="M32,42 Q32,20 50,20 Q68,20 68,42 Q60,30 50,30 Q40,30 32,42 Z" fill="#292524"/>
        <!-- Face -->
        <ellipse cx="50" cy="42" rx="14.5" ry="16" fill="#FDE2C4" stroke="#92400E" stroke-width="1.2"/>
        <!-- Focused eyes & confident expression -->
        <circle cx="44" cy="41" r="2.2" fill="#064E3B"/><circle cx="44.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="41" r="2.2" fill="#064E3B"/><circle cx="56.8" cy="40.2" r="0.8" fill="#FFF"/>
        <path d="M45,49 Q50,52.5 55,49" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Glowing Radium vial -->
        <circle cx="80" cy="58" r="11" fill="#34D399" opacity="0.24"/>
        <rect x="75" y="42" width="10" height="27" rx="5" fill="#064E3B" stroke="#A7F3D0" stroke-width="1.4"/>
        <rect x="76.5" y="53" width="7" height="14.5" rx="3.5" fill="#34D399"/>
        <rect x="73.5" y="39" width="13" height="3.5" rx="1.5" fill="#FDE68A"/>
      `;
      break;

    case 'upward_chart_bar':
      // Keynes: Dapper 1930s economist with walrus mustache, suit & bow tie, rising golden bar chart
      artwork = `
        <!-- Rising gold chart bars in background -->
        <rect x="12" y="48" width="7" height="20" fill="#B45309" opacity="0.55"/>
        <rect x="21" y="38" width="7" height="30" fill="#D97706" opacity="0.55"/>
        <rect x="73" y="28" width="7" height="40" fill="#F59E0B" opacity="0.65"/>
        <rect x="82" y="18" width="7" height="50" fill="#FDE047" opacity="0.7"/>
        <!-- Tailored suit & bow tie -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#1E293B" stroke="#FBBF24" stroke-width="1.4"/>
        <polygon points="44,62 50,74 56,62" fill="#F8FAFC"/>
        <polygon points="43,65 50,68 43,71" fill="#D97706"/>
        <polygon points="57,65 50,68 57,71" fill="#D97706"/>
        <!-- Head & neatly parted hair -->
        <ellipse cx="50" cy="41" rx="15.5" ry="17" fill="#FDE0B6" stroke="#92400E" stroke-width="1.2"/>
        <path d="M34,36 Q35,21 50,21 Q65,21 66,36 Q59,28 50,29 Q41,28 34,36 Z" fill="#44403C"/>
        <!-- Eyes -->
        <circle cx="44" cy="40" r="2.2" fill="#1C1917"/><circle cx="44.8" cy="39.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="40" r="2.2" fill="#1C1917"/><circle cx="56.8" cy="39.2" r="0.8" fill="#FFF"/>
        <!-- Iconic walrus mustache -->
        <path d="M39,49 Q45,45 50,48 Q55,45 61,49 Q57,54 50,51 Q43,54 39,49 Z" fill="#44403C"/>
      `;
      break;

    case 'greek_column_scroll':
      // Socrates: Balding crown, curly white philosopher beard, raised eyebrow & "?" parchment scroll
      artwork = `
        <!-- Parchment scroll with "?" -->
        <rect x="70" y="14" width="18" height="24" rx="3" fill="#FEF3C7" stroke="#92400E" stroke-width="1.2"/>
        <text x="79" y="31" text-anchor="middle" fill="#475569" font-size="14" font-weight="bold" font-family="serif">?</text>
        <!-- Greek himation cloak -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#475569" stroke="#CBD5E1" stroke-width="1.4"/>
        <path d="M28,64 Q48,74 72,64 L66,82 L34,82 Z" fill="#E2E8F0" opacity="0.85"/>
        <!-- Side tufts of hair (balding top) -->
        <circle cx="33" cy="36" r="6" fill="#E2E8F0"/>
        <circle cx="67" cy="36" r="6" fill="#E2E8F0"/>
        <!-- Domed philosopher head -->
        <ellipse cx="50" cy="39" rx="16" ry="18" fill="#F7D3AE" stroke="#92400E" stroke-width="1.2"/>
        <!-- Knowing raised brow + eyes -->
        <path d="M39,34 Q43,30 47,34" fill="none" stroke="#64748B" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M53,35 Q57,34 61,35" fill="none" stroke="#64748B" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="43.5" cy="39" r="2.2" fill="#1E293B"/><circle cx="44.3" cy="38.2" r="0.8" fill="#FFF"/>
        <circle cx="56.5" cy="39" r="2.2" fill="#1E293B"/><circle cx="57.3" cy="38.2" r="0.8" fill="#FFF"/>
        <!-- Snub nose -->
        <ellipse cx="50" cy="43.5" rx="3" ry="2.2" fill="#E8B88A"/>
        <!-- Full curly white beard -->
        <path d="M34,44 Q33,63 50,67 Q67,63 66,44 Q58,50 50,49 Q42,50 34,44 Z" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1.1"/>
        <path d="M45,50 Q50,53 55,50" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
      `;
      break;

    case 'bell_curve_sigma':
      // Gauss: Iconic velvet skullcap/beret, silver side hair, sharp eyes, glowing blue bell curve & Sigma
      artwork = `
        <!-- Normal distribution curve behind -->
        <path d="M8,64 C24,64 32,16 50,16 C68,16 76,64 92,64" fill="none" stroke="#60A5FA" stroke-width="2" opacity="0.65"/>
        <text x="80" y="30" text-anchor="middle" fill="#93C5FD" font-size="16" font-weight="bold" font-family="serif">Σ</text>
        <!-- Dark academic coat -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#1E3A8A" stroke="#93C5FD" stroke-width="1.4"/>
        <polygon points="44,62 50,74 56,62" fill="#F8FAFC"/>
        <!-- Silver side hair -->
        <ellipse cx="33" cy="41" rx="5.5" ry="9" fill="#CBD5E1"/>
        <ellipse cx="67" cy="41" rx="5.5" ry="9" fill="#CBD5E1"/>
        <!-- Head -->
        <ellipse cx="50" cy="42" rx="15.5" ry="17" fill="#FDE0B6" stroke="#92400E" stroke-width="1.2"/>
        <!-- Gauss's iconic velvet beret / skullcap -->
        <path d="M31,33 Q34,16 50,16 Q66,16 69,33 Q50,27 31,33 Z" fill="#1E293B" stroke="#93C5FD" stroke-width="1.3"/>
        <!-- Sharp intelligent eyes -->
        <circle cx="44" cy="41" r="2.2" fill="#0F172A"/><circle cx="44.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="41" r="2.2" fill="#0F172A"/><circle cx="56.8" cy="40.2" r="0.8" fill="#FFF"/>
        <path d="M44,50 Q50,53 56,50" fill="none" stroke="#78350F" stroke-width="1.6" stroke-linecap="round"/>
      `;
      break;

    case 'laurel_wreath_book':
      // Aristotle: Noble Greek thinker wearing a golden laurel wreath, white toga & open golden codex
      artwork = `
        <!-- Classic toga -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#334155" stroke="#FDE68A" stroke-width="1.4"/>
        <path d="M32,63 L50,78 L68,63 L64,82 L36,82 Z" fill="#F8FAFC"/>
        <!-- Dark curly hair -->
        <circle cx="34" cy="34" r="7" fill="#57534E"/>
        <circle cx="66" cy="34" r="7" fill="#57534E"/>
        <circle cx="50" cy="23" r="10" fill="#57534E"/>
        <!-- Head -->
        <ellipse cx="50" cy="41" rx="15.5" ry="17" fill="#F7D3AE" stroke="#92400E" stroke-width="1.2"/>
        <!-- Golden Laurel Wreath -->
        <path d="M31,32 Q50,22 69,32" fill="none" stroke="#F59E0B" stroke-width="2.2"/>
        <ellipse cx="34" cy="29" rx="4" ry="2" transform="rotate(-25 34 29)" fill="#FDE047"/>
        <ellipse cx="42" cy="25" rx="4" ry="2" transform="rotate(-10 42 25)" fill="#FDE047"/>
        <ellipse cx="58" cy="25" rx="4" ry="2" transform="rotate(10 58 25)" fill="#FDE047"/>
        <ellipse cx="66" cy="29" rx="4" ry="2" transform="rotate(25 66 29)" fill="#FDE047"/>
        <!-- Calm wise gaze -->
        <circle cx="44" cy="40" r="2.2" fill="#1C1917"/><circle cx="44.8" cy="39.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="40" r="2.2" fill="#1C1917"/><circle cx="56.8" cy="39.2" r="0.8" fill="#FFF"/>
        <!-- Neat trimmed beard -->
        <path d="M36,46 Q38,61 50,62 Q62,61 64,46 Q57,51 50,51 Q43,51 36,46 Z" fill="#57534E"/>
        <path d="M45,51 Q50,54 55,51" fill="none" stroke="#F7D3AE" stroke-width="1.3" stroke-linecap="round"/>
        <!-- Open golden book badge bottom-right -->
        <path d="M68,62 Q75,59 80,63 Q85,59 92,62 L92,76 Q85,73 80,77 Q75,73 68,76 Z" fill="#FEF3C7" stroke="#D97706" stroke-width="1.2"/>
      `;
      break;

    case 'relativity_orbit_clock':
      // Einstein: Wild fluffy white hair, bushy mustache, twinkling playful eyes, spacetime orbit & E=mc²
      artwork = `
        <!-- Spacetime orbit rings -->
        <ellipse cx="50" cy="44" rx="40" ry="13" transform="rotate(-18 50 44)" fill="none" stroke="#C084FC" stroke-width="1.3" opacity="0.7"/>
        <text x="80" y="21" text-anchor="middle" fill="#FDE68A" font-size="9.5" font-weight="bold" font-family="serif">E=mc²</text>
        <!-- Dark sweater -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#3B0764" stroke="#C084FC" stroke-width="1.4"/>
        <!-- Iconic wild fluffy white hair clouds -->
        <circle cx="27" cy="38" r="10" fill="#F1F5F9"/>
        <circle cx="73" cy="38" r="10" fill="#F1F5F9"/>
        <circle cx="31" cy="24" r="9.5" fill="#F8FAFC"/>
        <circle cx="69" cy="24" r="9.5" fill="#F8FAFC"/>
        <circle cx="43" cy="18" r="9" fill="#FFFFFF"/>
        <circle cx="57" cy="18" r="9" fill="#FFFFFF"/>
        <circle cx="25" cy="48" r="7" fill="#E2E8F0"/>
        <circle cx="75" cy="48" r="7" fill="#E2E8F0"/>
        <!-- Face -->
        <ellipse cx="50" cy="43" rx="15.5" ry="17" fill="#FDE0B6" stroke="#92400E" stroke-width="1.2"/>
        <!-- Forehead wrinkle & twinkling eyes -->
        <path d="M43,32 Q50,30 57,32" fill="none" stroke="#D97706" stroke-width="0.9" opacity="0.6"/>
        <circle cx="43.5" cy="41" r="2.5" fill="#1E1B4B"/><circle cx="44.5" cy="40" r="1" fill="#FFF"/>
        <circle cx="56.5" cy="41" r="2.5" fill="#1E1B4B"/><circle cx="57.5" cy="40" r="1" fill="#FFF"/>
        <!-- Bushy white mustache & cheeky grin -->
        <path d="M36,50 Q43,45 50,49 Q57,45 64,50 Q58,56 50,53 Q42,56 36,50 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="0.9"/>
        <path d="M46,54 Q50,58 54,54" fill="#FB7185" stroke="#9F1239" stroke-width="0.8"/>
      `;
      break;

    case 'evolution_tree_finch':
      // Darwin: Venerable naturalist with long flowing white beard, domed forehead, thick brows & Galapagos finch
      artwork = `
        <!-- Victorian coat -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#451A03" stroke="#FBBF24" stroke-width="1.4"/>
        <!-- Side tufts of white hair -->
        <circle cx="32" cy="36" r="7" fill="#E2E8F0"/>
        <circle cx="68" cy="36" r="7" fill="#E2E8F0"/>
        <!-- Domed naturalist head -->
        <ellipse cx="50" cy="37" rx="16" ry="17.5" fill="#F7D3AE" stroke="#92400E" stroke-width="1.2"/>
        <!-- Thick expressive eyebrows & gentle eyes -->
        <path d="M38,34 Q43,31 48,34" fill="none" stroke="#CBD5E1" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M52,34 Q57,31 62,34" fill="none" stroke="#CBD5E1" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="43.5" cy="38.5" r="2.2" fill="#1C1917"/><circle cx="44.3" cy="37.7" r="0.8" fill="#FFF"/>
        <circle cx="56.5" cy="38.5" r="2.2" fill="#1C1917"/><circle cx="57.3" cy="37.7" r="0.8" fill="#FFF"/>
        <!-- Long flowing white beard -->
        <path d="M33,43 Q31,73 50,79 Q69,73 67,43 Q58,50 50,49 Q42,50 33,43 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2"/>
        <path d="M44,50 Q50,53 56,50" fill="none" stroke="#78350F" stroke-width="1.4" stroke-linecap="round"/>
        <!-- Cute Galapagos finch perched on right shoulder -->
        <ellipse cx="79" cy="56" rx="8" ry="6" fill="#F59E0B" stroke="#78350F" stroke-width="1.1"/>
        <polygon points="86,55 93,54 87,59" fill="#EA580C"/>
        <circle cx="82" cy="54" r="1.3" fill="#1C1917"/>
        <path d="M74,58 Q77,62 81,59" fill="none" stroke="#FEF3C7" stroke-width="1.2"/>
      `;
      break;

    default:
      artwork = `
        <circle cx="50" cy="42" r="20" fill="${glow}" fill-opacity="0.3" stroke="${accent}" stroke-width="2"/>
        <text x="50" y="49" text-anchor="middle" fill="${accent}" font-size="20" font-family="serif">★</text>
      `;
  }

  return `
    <svg viewBox="0 0 100 84" class="tarot-svg" aria-hidden="true">
      <defs>
        <linearGradient id="bg-${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${bgTop}"/>
          <stop offset="100%" stop-color="${bgBot}"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="98" height="82" rx="8" fill="url(#bg-${uid})" stroke="${accent}" stroke-width="1.3" opacity="0.96"/>
      ${artwork}
    </svg>
  `;
}

/**
 * Charismatic Tavern Manager portrait (monocle, scholar vest, bow tie, expressive eyes & smile)
 */
export function renderTavernManagerSvg(mood: ManagerMood): string {
  const mouth =
    mood === 'amazed'
      ? '<ellipse cx="50" cy="64" rx="5.5" ry="6.5" fill="#7C2D12" stroke="#FDE68A" stroke-width="1.2"/>'
      : mood === 'smirk'
        ? '<path d="M41,63 Q51,69 61,60" fill="none" stroke="#451A03" stroke-width="2.4" stroke-linecap="round"/>'
        : mood === 'wink'
          ? '<path d="M40,62 Q50,70 60,62" fill="none" stroke="#451A03" stroke-width="2.4" stroke-linecap="round"/>'
          : '<path d="M42,63 Q50,68 58,63" fill="none" stroke="#451A03" stroke-width="2.2" stroke-linecap="round"/>';

  const leftEye =
    mood === 'wink'
      ? '<path d="M35,46 Q40,42 45,46" fill="none" stroke="#1C1917" stroke-width="2.3" stroke-linecap="round"/>'
      : '<circle cx="40" cy="46" r="3" fill="#1C1917"/><circle cx="41" cy="45" r="1" fill="#FFF"/>';

  const rightEye =
    mood === 'amazed'
      ? '<circle cx="60" cy="46" r="4" fill="#1C1917"/><circle cx="61.2" cy="44.5" r="1.4" fill="#FFF"/>'
      : '<circle cx="60" cy="46" r="3" fill="#1C1917"/><circle cx="61" cy="45" r="1" fill="#FFF"/>';

  return `
    <svg viewBox="0 0 100 100" class="manager-svg" aria-hidden="true">
      <defs>
        <radialGradient id="mgr-bg" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stop-color="#3F2E1A"/>
          <stop offset="100%" stop-color="#17120C"/>
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="url(#mgr-bg)" stroke="#D4AF37" stroke-width="3"/>
      <circle cx="50" cy="50" r="42" fill="none" stroke="#FDE68A" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.6"/>
      <path d="M18,92 Q24,74 50,74 Q76,74 82,92 Z" fill="#1E293B" stroke="#D4AF37" stroke-width="1.5"/>
      <polygon points="44,74 50,86 56,74" fill="#F8FAFC"/>
      <polygon points="42,76 50,80 42,84" fill="#B91C1C"/>
      <polygon points="58,76 50,80 58,84" fill="#B91C1C"/>
      <circle cx="50" cy="80" r="2.2" fill="#FDE68A"/>
      <ellipse cx="50" cy="49" rx="21" ry="23" fill="#FDE0B6" stroke="#92400E" stroke-width="1.5"/>
      <path d="M28,44 Q28,22 50,22 Q72,22 72,44 Q64,34 50,34 Q36,34 28,44 Z" fill="#44403C"/>
      <path d="M24,33 Q50,15 76,33 L72,37 Q50,25 28,37 Z" fill="#78350F" stroke="#D4AF37" stroke-width="1.4"/>
      ${leftEye}
      ${rightEye}
      <circle cx="60" cy="46" r="8.5" fill="#38BDF8" fill-opacity="0.16" stroke="#FBBF24" stroke-width="2"/>
      <path d="M68,50 Q73,64 70,78" fill="none" stroke="#FBBF24" stroke-width="1.2" stroke-dasharray="2 1.5"/>
      <path d="M38,57 Q44,53 50,56 Q56,53 62,57 Q56,60 50,58 Q44,60 38,57 Z" fill="#57534E"/>
      ${mouth}
    </svg>
  `;
}

/**
 * Generates vintage academic medallion SVG portraits for the 5 Starting Mentors.
 */
export function renderMentorSvg(mentorId: MentorId): string {
  let ringColor = '#F59E0B';
  let bgTop = '#3B2814';
  let bgBot = '#150F09';
  let artwork = '';

  switch (mentorId) {
    case 'archimedes':
      ringColor = '#F59E0B';
      bgTop = '#422B0D';
      bgBot = '#181006';
      artwork = `
        <!-- Golden lever & spiral behind -->
        <line x1="16" y1="30" x2="84" y2="20" stroke="#FDE68A" stroke-width="1.6" opacity="0.55"/>
        <polygon points="50,26 44,35 56,35" fill="#F59E0B" opacity="0.6"/>
        <!-- Toga -->
        <path d="M18,90 Q24,68 50,68 Q76,68 82,90 Z" fill="#92400E" stroke="#FDE68A" stroke-width="1.5"/>
        <path d="M32,69 Q50,80 68,69 L62,90 L38,90 Z" fill="#FEF3C7" opacity="0.9"/>
        <!-- Wild silver-white hair & laurel -->
        <circle cx="31" cy="42" r="8" fill="#E2E8F0"/>
        <circle cx="69" cy="42" r="8" fill="#E2E8F0"/>
        <circle cx="36" cy="29" r="7" fill="#F1F5F9"/>
        <circle cx="64" cy="29" r="7" fill="#F1F5F9"/>
        <!-- Head -->
        <ellipse cx="50" cy="46" rx="17" ry="19" fill="#F7D3AE" stroke="#92400E" stroke-width="1.3"/>
        <!-- Excited eureka eyes -->
        <circle cx="43.5" cy="44" r="2.5" fill="#1C1917"/><circle cx="44.4" cy="43.1" r="0.9" fill="#FFF"/>
        <circle cx="56.5" cy="44" r="2.5" fill="#1C1917"/><circle cx="57.4" cy="43.1" r="0.9" fill="#FFF"/>
        <!-- Full silver beard & happy grin -->
        <path d="M33,49 Q33,70 50,74 Q67,70 67,49 Q59,56 50,55 Q41,56 33,49 Z" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.1"/>
        <path d="M44,55 Q50,60 56,55" fill="none" stroke="#78350F" stroke-width="1.7" stroke-linecap="round"/>
        <!-- Golden crown / Eureka spark on right -->
        <polygon points="73,63 75,54 79,59 83,52 86,63" fill="#FBBF24" stroke="#FEF08A" stroke-width="1"/>
        <path d="M80,35 L80,43 M76,39 L84,39" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/>
      `;
      break;

    case 'hypatia':
      ringColor = '#A855F7';
      bgTop = '#2E1848';
      bgBot = '#12091E';
      artwork = `
        <!-- Celestial astrolabe rings -->
        <circle cx="50" cy="44" r="34" fill="none" stroke="#DDD6FE" stroke-width="1" stroke-dasharray="3 3" opacity="0.5"/>
        <ellipse cx="50" cy="44" rx="34" ry="13" transform="rotate(-18 50 44)" fill="none" stroke="#C084FC" stroke-width="1.1" opacity="0.55"/>
        <circle cx="22" cy="24" r="2" fill="#FDE68A"/>
        <circle cx="79" cy="22" r="1.6" fill="#E9D5FF"/>
        <!-- Flowing violet-indigo chiton -->
        <path d="M18,90 Q24,68 50,68 Q76,68 82,90 Z" fill="#4C1D95" stroke="#DDD6FE" stroke-width="1.5"/>
        <path d="M36,69 Q50,78 64,69" fill="none" stroke="#FDE68A" stroke-width="1.8"/>
        <!-- Dark classical waves hair -->
        <path d="M29,56 Q27,24 50,22 Q73,24 71,56 Q65,64 60,64 L40,64 Q35,64 29,56 Z" fill="#291D1A"/>
        <!-- Head -->
        <ellipse cx="50" cy="46" rx="15.5" ry="18" fill="#F5CFA8" stroke="#78350F" stroke-width="1.2"/>
        <!-- Golden diadem headband -->
        <path d="M34,37 Q50,29 66,37" fill="none" stroke="#FBBF24" stroke-width="2.6"/>
        <circle cx="50" cy="32.5" r="2.6" fill="#FDE047"/>
        <!-- Bright eyes & serene smile -->
        <circle cx="44" cy="46" r="2.3" fill="#1E1B4B"/><circle cx="44.8" cy="45.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="46" r="2.3" fill="#1E1B4B"/><circle cx="56.8" cy="45.2" r="0.8" fill="#FFF"/>
        <path d="M45,54 Q50,58 55,54" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Brass astrolabe prop -->
        <circle cx="77" cy="64" r="9.5" fill="none" stroke="#FDE68A" stroke-width="1.8"/>
        <line x1="70" y1="71" x2="84" y2="57" stroke="#FBBF24" stroke-width="1.5"/>
      `;
      break;

    case 'ada_lovelace':
      ringColor = '#38BDF8';
      bgTop = '#12334A';
      bgBot = '#091622';
      artwork = `
        <!-- Analytical Engine brass gears -->
        <circle cx="24" cy="30" r="10" fill="none" stroke="#7DD3FC" stroke-width="2.2" stroke-dasharray="4 3" opacity="0.65"/>
        <circle cx="78" cy="32" r="8" fill="none" stroke="#FDE68A" stroke-width="2" stroke-dasharray="3.5 2.5" opacity="0.65"/>
        <!-- Victorian cobalt gown -->
        <path d="M18,90 Q24,67 50,67 Q76,67 82,90 Z" fill="#0369A1" stroke="#BAE6FD" stroke-width="1.5"/>
        <path d="M39,68 Q50,76 61,68" fill="none" stroke="#F8FAFC" stroke-width="2.2"/>
        <!-- Victorian ringlets hair -->
        <circle cx="31" cy="47" r="7.5" fill="#3B2314"/>
        <circle cx="69" cy="47" r="7.5" fill="#3B2314"/>
        <path d="M33,40 Q50,20 67,40 Q58,31 50,32 Q42,31 33,40 Z" fill="#3B2314"/>
        <!-- Head -->
        <ellipse cx="50" cy="46" rx="15" ry="17.5" fill="#FDE2C8" stroke="#92400E" stroke-width="1.2"/>
        <!-- Clever eyes & confident smile -->
        <circle cx="44" cy="45" r="2.3" fill="#0F172A"/><circle cx="44.8" cy="44.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="45" r="2.3" fill="#0F172A"/><circle cx="56.8" cy="44.2" r="0.8" fill="#FFF"/>
        <path d="M45,54 Q50,57.5 55,54" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Punch card prop -->
        <rect x="68" y="55" width="18" height="22" rx="2" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.3"/>
        <circle cx="73" cy="61" r="1.4" fill="#0369A1"/>
        <circle cx="80" cy="61" r="1.4" fill="#0369A1"/>
        <circle cx="76" cy="67" r="1.4" fill="#0369A1"/>
        <circle cx="73" cy="72" r="1.4" fill="#0369A1"/>
      `;
      break;

    case 'ibn_al_haytham':
      ringColor = '#10B981';
      bgTop = '#103A2D';
      bgBot = '#071913';
      artwork = `
        <!-- Refracted light rays -->
        <line x1="12" y1="36" x2="36" y2="30" stroke="#F8FAFC" stroke-width="2" opacity="0.6"/>
        <line x1="66" y1="26" x2="88" y2="20" stroke="#38BDF8" stroke-width="1.8" opacity="0.7"/>
        <line x1="66" y1="29" x2="88" y2="27" stroke="#34D399" stroke-width="1.8" opacity="0.7"/>
        <line x1="66" y1="32" x2="88" y2="34" stroke="#FBBF24" stroke-width="1.8" opacity="0.7"/>
        <!-- Emerald robe -->
        <path d="M18,90 Q24,68 50,68 Q76,68 82,90 Z" fill="#065F46" stroke="#6EE7B7" stroke-width="1.5"/>
        <path d="M42,68 L50,82 L58,68" fill="#D1FAE5" opacity="0.85"/>
        <!-- Scholarly wrapped turban -->
        <ellipse cx="50" cy="30" rx="21" ry="13" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4"/>
        <path d="M32,31 Q50,24 68,31" fill="none" stroke="#10B981" stroke-width="2.2"/>
        <!-- Head -->
        <ellipse cx="50" cy="48" rx="15.5" ry="17" fill="#E8B88A" stroke="#78350F" stroke-width="1.2"/>
        <!-- Sharp observant eyes -->
        <circle cx="44" cy="46" r="2.3" fill="#1C1917"/><circle cx="44.8" cy="45.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="46" r="2.3" fill="#1C1917"/><circle cx="56.8" cy="45.2" r="0.8" fill="#FFF"/>
        <!-- Neat dark beard -->
        <path d="M36,52 Q38,67 50,69 Q62,67 64,52 Q57,57 50,56 Q43,57 36,52 Z" fill="#292524"/>
        <path d="M45,56 Q50,59 55,56" fill="none" stroke="#E8B88A" stroke-width="1.2" stroke-linecap="round"/>
        <!-- Crystal prism prop -->
        <polygon points="78,52 68,71 88,71" fill="#38BDF8" fill-opacity="0.35" stroke="#BAE6FD" stroke-width="1.6"/>
      `;
      break;

    case 'zhu_chongzhi':
      ringColor = '#EF4444';
      bgTop = '#441717';
      bgBot = '#1A0909';
      artwork = `
        <!-- Inscribed circle-polygon & Pi symbol -->
        <circle cx="50" cy="44" r="33" fill="none" stroke="#FCA5A5" stroke-width="1.1" opacity="0.45"/>
        <polygon points="50,11 78,27 78,61 50,77 22,61 22,27" fill="none" stroke="#FDE68A" stroke-width="1" opacity="0.45"/>
        <text x="16" y="29" fill="#FDE68A" font-size="14" font-family="serif" font-weight="700" opacity="0.85">π</text>
        <!-- Classical crimson scholar robe -->
        <path d="M18,90 Q24,68 50,68 Q76,68 82,90 Z" fill="#991B1B" stroke="#FDE68A" stroke-width="1.5"/>
        <path d="M38,68 L50,84 L62,68" fill="none" stroke="#FDE68A" stroke-width="2.2"/>
        <!-- Classical Chinese scholar cap (Guan) -->
        <path d="M34,35 Q36,20 50,20 Q64,20 66,35 Z" fill="#1F2937" stroke="#FDE68A" stroke-width="1.4"/>
        <line x1="27" y1="30" x2="73" y2="30" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/>
        <!-- Head -->
        <ellipse cx="50" cy="47" rx="15.5" ry="17" fill="#F8D8B4" stroke="#92400E" stroke-width="1.2"/>
        <!-- Calm wise eyes & flowing scholar beard -->
        <path d="M40,44 Q44,42 47,44" fill="none" stroke="#1C1917" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M53,44 Q56,42 60,44" fill="none" stroke="#1C1917" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="43.5" cy="47" r="2.1" fill="#1C1917"/>
        <circle cx="56.5" cy="47" r="2.1" fill="#1C1917"/>
        <path d="M41,56 Q50,53 59,56" fill="none" stroke="#44403C" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M45,59 Q50,74 55,59 Z" fill="#44403C"/>
        <!-- Bamboo counting rods prop -->
        <line x1="74" y1="53" x2="78" y2="73" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="79" y1="52" x2="83" y2="72" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="84" y1="54" x2="87" y2="73" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round"/>
      `;
      break;
  }

  return `
    <svg viewBox="0 0 100 100" class="mentor-svg" aria-hidden="true">
      <defs>
        <radialGradient id="mentor-bg-${mentorId}" cx="50%" cy="38%" r="60%">
          <stop offset="0%" stop-color="${bgTop}"/>
          <stop offset="100%" stop-color="${bgBot}"/>
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="url(#mentor-bg-${mentorId})" stroke="${ringColor}" stroke-width="3"/>
      <circle cx="50" cy="50" r="42" fill="none" stroke="#FDE68A" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.5"/>
      ${artwork}
    </svg>
  `;
}

