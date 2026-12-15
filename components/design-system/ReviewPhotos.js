import React from 'react'
import { View, Image, Pressable, ScrollView, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { photoLabel } from './Pager'

/**
 * ReviewPhotos — фото отзыва: ряд плиток 60.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/Review/Uploaded photos (730:11446), плитка —
 * Image/Uploaded photo preview (730:11226).
 * Плитки 60 с шагом 8, скругление 8, рамка 1 внутри Line/Generic Subtle. С `onRemove` в правом верхнем
 * углу площадка 18 Brand/Background с корзиной 16 Semantic/Danger (поля 2 слева и снизу); с `onAdd`,
 * пока фото меньше `maxPhotos`, последняя плитка пустая с плюсом 24 Text/Hint. Не помещаются —
 * прокручиваются вбок.
 *
 * Плитка открывает (`onPhotoPress`), угол 28x28 — удаляет: до середины плитки он не доходит. Фото —
 * `source` картинки (адрес или файл устройства); не загрузилось — видна заглушка.
 *
 * @param {{ photos?: Array<object>, maxPhotos?: number, onPhotoPress?: (index: number) => void,
 *           onRemove?: (index: number) => void, onAdd?: Function,
 *           photoLabel?: (number: number, count: number) => string, removeLabel?: string, addLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           contentContainerStyle?: object, style?: object }} props
 */
export default function ReviewPhotos({
  photos = [],
  maxPhotos = 5,
  onPhotoPress,
  onRemove,
  onAdd,
  photoLabel: labelOf = photoLabel,
  removeLabel = 'Remove photo',
  addLabel = 'Add photo',
  renderIcon,
  contentContainerStyle,
  style,
}) {
  const { colors, radius } = usePersonalizationTheme()
  const rounded = { borderRadius: radius.buttonSm }
  const border = <View pointerEvents="none" style={[styles.border, rounded, { borderColor: colors.lineGenericSubtle }]} />

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // Ряд не выше плитки и не растягивается в колонке хоста.
      style={[styles.scroll, style]}
      contentContainerStyle={[styles.row, contentContainerStyle]}
    >
      {photos.map((photo, index) => {
        const Tile = onPhotoPress ? Pressable : View
        return (
          <View key={index} style={styles.tile}>
            <Tile
              accessible
              accessibilityRole={onPhotoPress ? 'imagebutton' : 'image'}
              accessibilityLabel={labelOf(index + 1, photos.length)}
              {...(onPhotoPress ? { onPress: () => onPhotoPress(index) } : null)}
              style={[styles.picture, rounded, { backgroundColor: colors.neutral50 }]}
            >
              <Image source={photo} resizeMode="cover" style={styles.image} />
            </Tile>
            {border}
            {onRemove ? (
              <Pressable
                onPress={() => onRemove(index)}
                accessibilityRole="button"
                accessibilityLabel={removeLabel}
                style={styles.corner}
              >
                <View style={[styles.plate, { backgroundColor: colors.brandBackground, borderBottomStartRadius: radius.md }]}>
                  {renderIcon ? renderIcon(PERSONALIZATION_ICONS.trashCanAltFill, colors.semanticDanger, TRASH) : null}
                </View>
              </Pressable>
            ) : null}
          </View>
        )
      })}
      {onAdd && photos.length < maxPhotos ? (
        <Pressable onPress={onAdd} accessibilityRole="button" accessibilityLabel={addLabel} style={[styles.tile, styles.add]}>
          {border}
          {renderIcon ? renderIcon(PERSONALIZATION_ICONS.plusLarge, colors.textHint, PLUS) : null}
        </Pressable>
      ) : null}
    </ScrollView>
  )
}

export const PHOTO_TILE = 60
const PLATE = 18
const TRASH = 16
const PLUS = 24
/** Угол плитки, который удаляет. */
export const REMOVE_CORNER = 28

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  row: { gap: 8 },
  tile: { width: PHOTO_TILE, height: PHOTO_TILE },
  picture: { width: PHOTO_TILE, height: PHOTO_TILE, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  border: { ...StyleSheet.absoluteFillObject, borderWidth: 1 },
  corner: { position: 'absolute', top: 0, end: 0, width: REMOVE_CORNER, height: REMOVE_CORNER, alignItems: 'flex-end' },
  plate: { width: PLATE, height: PLATE, paddingStart: PLATE - TRASH, paddingBottom: PLATE - TRASH },
  add: { alignItems: 'center', justifyContent: 'center' },
})
