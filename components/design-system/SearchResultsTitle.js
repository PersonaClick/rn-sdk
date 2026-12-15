import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import TintedIconButton from './TintedIconButton'
import ButtonGroup from './ButtonGroup'
import Tag from './Tag'

/**
 * SearchResultsTitle — заголовок выдачи поиска и категории.
 *
 * Источник: Figma Mobile SDK UI Kit, символы Title/Page/Search results (167:3807) и
 * Title/Page/Category (733:20353). Поля 16 слева и справа и 8 снизу (у категории снизу 0 — экран
 * категории задаёт его стилем), ряды через 4:
 * 1. ряд 40: «назад» — кнопка MD ghost angle-large-left Text/Primary, название 20/32 Text/Primary на
 *    всю ширину, у категории стрелка к подкатегориям (`onSubcategories`) — angle-large-down Text/Hint;
 * 2. ряд 40 через 12: фильтр (equalizer-horizontal) и сортировка (arrows-up-down) — кнопки MD ghost
 *    через 4, строка «найдено N товаров» 14/20 Text/Secondary (число и последнее слово полужирные) и
 *    в конце переключатель вида — группа кнопок MD grid-2x2 / list;
 * 3. применённые фильтры — теги MD secondary с крестиком через 4.
 * Кнопки и строка второго ряда — с `results`, третий ряд — с фильтрами; переключатель вида есть
 * всегда, поэтому второй ряд рисуется всегда.
 *
 * Собран из готовых компонентов: TintedIconButton, ButtonGroup, Tag.
 * Слова строки «найдено N товаров» — параметры, локализация за интегратором.
 *
 * @param {{ title: string, selectedViewIndex?: number, onBack?: Function, backLabel?: string,
 *           onViewChange?: (index: number) => void, onFilters?: Function, onSort?: Function,
 *           showFiltersButton?: boolean, showSortButton?: boolean,
 *           results?: { prefix: string, count?: number, suffix: string },
 *           filters?: Array<{ label: string, onRemove: Function }>,
 *           onSubcategories?: Function, subcategoriesLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function SearchResultsTitle({
  title,
  selectedViewIndex = 0,
  onBack,
  backLabel = 'Back',
  onViewChange,
  onFilters,
  onSort,
  showFiltersButton = true,
  showSortButton = true,
  results,
  filters = [],
  onSubcategories,
  subcategoriesLabel = 'Subcategories',
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const regular = [theme.typography.smDefault, { color: colors.textSecondary }]
  const strong = [theme.typography.smEmphasized, { color: colors.textSecondary }]
  const control = (icon, onPress) => (
    <TintedIconButton icon={icon} color={colors.textPrimary} onPress={onPress} renderIcon={renderIcon} />
  )
  const filtersButton = results && showFiltersButton
  const sortButton = results && showSortButton

  return (
    <View style={[styles.column, style]}>
      <View style={styles.row}>
        {/* «Назад» на месте и без onBack, как было. */}
        <TintedIconButton
          icon={PERSONALIZATION_ICONS.angleLargeLeft}
          color={colors.textPrimary}
          label={backLabel}
          onPress={onBack}
          renderIcon={renderIcon}
        />
        <Text accessibilityRole="header" style={[theme.typography.xlEmphasized, styles.title, { color: colors.textPrimary }]}>
          {title}
        </Text>
        {onSubcategories ? (
          <TintedIconButton
            icon={PERSONALIZATION_ICONS.angleLargeDown}
            color={colors.textHint}
            label={subcategoriesLabel}
            onPress={onSubcategories}
            renderIcon={renderIcon}
          />
        ) : null}
      </View>

      <View style={[styles.row, styles.results]}>
        {filtersButton || sortButton ? (
          <View style={styles.controls}>
            {filtersButton ? control(PERSONALIZATION_ICONS.equalizerHorizontal, onFilters) : null}
            {sortButton ? control(PERSONALIZATION_ICONS.arrowsUpDown, onSort) : null}
          </View>
        ) : null}
        {/* Строка занимает середину и без числа: переключатель остаётся в конце ряда. */}
        <View style={styles.found}>
          {/* Число ещё неизвестно (выдача грузится) — кнопки на месте, «Найдено 0» не рисуется. */}
          {results && results.count != null ? (
            <>
              {/* Пустое слово не рисуется: иначе перед числом остаётся отступ (у категории — «N products»). */}
              {results.prefix ? <Text style={regular}>{results.prefix}</Text> : null}
              <Text style={strong}>{String(results.count)}</Text>
              {results.suffix ? <Text style={strong}>{results.suffix}</Text> : null}
            </>
          ) : null}
        </View>
        <ButtonGroup
          items={VIEW_ITEMS}
          selectedIndex={selectedViewIndex}
          onSelect={onViewChange}
          renderIcon={renderIcon}
        />
      </View>

      {filters.length > 0 ? (
        <View style={styles.filters}>
          {filters.map((filter, index) => (
            <Tag
              key={index}
              label={filter.label}
              view="secondary"
              onRemove={filter.onRemove}
              renderRemoveIcon={renderIcon ? (svg, color) => renderIcon(svg, color, 16) : undefined}
            />
          ))}
        </View>
      ) : null}
    </View>
  )
}

/** Плитка и список: обычные grid-2x2 и list в обоих состояниях, без залитых вариантов. */
const VIEW_ITEMS = [{ icon: PERSONALIZATION_ICONS.grid2x2 }, { icon: PERSONALIZATION_ICONS.list }]

const styles = StyleSheet.create({
  column: { gap: 4, paddingHorizontal: 16, paddingBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 40 },
  title: { flex: 1 },
  results: { gap: 12 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  found: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4 },
  filters: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
})
