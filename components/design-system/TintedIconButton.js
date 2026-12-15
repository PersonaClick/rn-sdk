import React from 'react'
import Button from './Button'

/**
 * TintedIconButton — кнопка-иконка кита со своим цветом иконки. Внутренняя.
 *
 * Button красит иконку сам (Ghost — в Text/Primary), а в шапках, карточках и просмотре фото у иконок
 * цвет свой: крестик Text/Hint, сердце Semantic/Danger. Размеры, подложка и нажатие — кнопки.
 *
 * @param {{ icon: string, color: string, label?: string, size?: 'lg'|'md'|'sm',
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode }} props
 *        остальное — как у Button
 */
export default function TintedIconButton({ icon, color, label, size = 'md', view = 'ghost', renderIcon, ...rest }) {
  return (
    <Button
      {...rest}
      size={size}
      view={view}
      iconStart={icon}
      renderIcon={renderIcon ? (svg, _, side) => renderIcon(svg, color, side) : undefined}
      accessibilityLabel={label}
      hitSlop={rest.hitSlop ?? ICON_BUTTON_HIT_SLOP[size]}
    />
  )
}

/** Касание 44x44 вокруг кнопки 40 и 32. */
const ICON_BUTTON_HIT_SLOP = { md: 2, sm: 6 }
