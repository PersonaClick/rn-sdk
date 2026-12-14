import React from 'react'
import { View, Pressable, StyleSheet } from 'react-native'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { storyIconRenderer } from './storyIcons'
import { storyColor } from './storySupport'

/**
 * Кнопки плеера сторис v3 (DEV-4937, `stories-actions` JS SDK): «Нравится», «Не нравится» и
 * «Сохранить» внизу слайда, столбиком справа. Какие показывать — из темы блока (`settings` ленты:
 * `like_button` / `dislike_button` / `save_button`), нажатое состояние — из кампании (`reaction`,
 * `favorite`). Цвет — `action_color` темы, нажатой — `action_active_color` (без них — белый и
 * #FD7C50, как у JS SDK); нажатая иконка ещё и залита.
 *
 * Кнопка забирает касание себе: тап и долгое нажатие по ней не листают слайд и не ставят паузу, и
 * жест просмотра у неё касание не отнимает (`cancelable={false}`).
 */

/** Кнопки плеера по порядку показа. */
export const STORY_ACTIONS = Object.freeze(['like', 'dislike', 'save'])

/** Цвет кнопок и нажатой кнопки по умолчанию — как у JS SDK. */
export const STORY_ACTION_COLOR = '#FFFFFF'
export const STORY_ACTION_ACTIVE_COLOR = '#FD7C50'

const ICONS = {
  like: [PERSONALIZATION_ICONS.heart, PERSONALIZATION_ICONS.heartFill],
  dislike: [PERSONALIZATION_ICONS.thumbDown, PERSONALIZATION_ICONS.thumbDownFill],
  save: [PERSONALIZATION_ICONS.bookmark, PERSONALIZATION_ICONS.bookmarkFill],
}

/** Иконка кнопки: контур, нажатая — залитая. */
export const storyActionIcon = (action, active) => (ICONS[action] || ICONS.like)[active ? 1 : 0]

/** Нажата ли кнопка у кампании: «Сохранить» — `favorite`, реакции — `reaction`. */
export const storyActionActive = (action, story) =>
  action === 'save' ? !!(story && story.favorite) : !!story && story.reaction === action

/** Цвет темы, если RN его поймёт (`#…`, `rgb()`), иначе `fallback`. */
export const storyActionColor = (value, fallback) => (storyColor(value) ? String(value).trim() : fallback)

/**
 * @param {{ actions: string[], story: object, color?: string|null, activeColor?: string|null,
 *           labels: { like: string, dislike: string, save: string },
 *           onPress: (action: string) => void, renderIcon?: Function, style?: object }} props
 */
export default function StoryActions({ actions, story, color, activeColor, labels, onPress, renderIcon, style }) {
  const list = (actions || []).filter((action) => STORY_ACTIONS.includes(action))
  if (list.length === 0) return null
  const icon = storyIconRenderer(renderIcon)
  const normal = storyActionColor(color, STORY_ACTION_COLOR)
  const pressed = storyActionColor(activeColor, STORY_ACTION_ACTIVE_COLOR)
  return (
    <View style={[styles.column, style]} pointerEvents="box-none">
      {list.map((action) => {
        const active = storyActionActive(action, story)
        return (
          <Pressable
            key={action}
            testID={`story-action-${action}`}
            onPress={() => onPress && onPress(action)}
            onLongPress={() => {}}
            cancelable={false}
            hitSlop={4}
            style={styles.button}
            accessibilityRole="button"
            accessibilityLabel={labels[action]}
            accessibilityState={{ selected: active }}
          >
            {icon(storyActionIcon(action, active), active ? pressed : normal, ICON_SIZE)}
          </Pressable>
        )
      })}
    </View>
  )
}

const BUTTON_SIZE = 40
const ICON_SIZE = 24

const styles = StyleSheet.create({
  column: { alignSelf: 'flex-end', gap: 10 },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
})
