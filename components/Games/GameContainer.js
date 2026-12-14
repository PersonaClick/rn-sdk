import React, { useEffect, useRef, useState } from 'react'
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import {
  currentGame,
  gameWebViewComponent,
  registerGameHost,
  subscribeGames,
  topGameHost,
} from '../../lib/games/container'
import { gameAllowsNavigation, gameBridgeScript, gameReceiveScript } from '../../lib/games/protocol'
import { popupTexts } from '../../lib/popupsV3/texts'
import { usePopupInsets } from '../PopupsV3/popupV3Insets'

/**
 * Полноэкранный контейнер игры (DEV-4968): модалка с WebView игровой страницы поверх текущего экрана.
 * Свой крестик у контейнера — только пока страница не прислала `ready` (у страницы свой); «назад»
 * Android закрывает игру. Страница не уходит со своего origin, ссылки открывает сообщением.
 *
 * Хост рисует игру, только если он верхний: `GamesLayer` — слой `<SdkPopupOverlay>`,
 * `GameNestedHost` — внутри модалки плеера сторис и модалки попапа v3 (на iOS модалка встаёт только
 * поверх модалки, внутри которой она нарисована).
 *
 * Игра, сменившая игру, рисуется в той же модалке: на iOS новая модалка, пока прежняя уходит с экрана,
 * не появилась бы.
 */

function GameScreen({ session }) {
  const WebView = gameWebViewComponent()
  const page = useRef(null)
  const [ready, setReady] = useState(session.ready)
  const insets = usePopupInsets()
  useEffect(() => {
    session.attach((message) => {
      if (page.current && typeof page.current.injectJavaScript === 'function') page.current.injectJavaScript(gameReceiveScript(message))
    })
    const off = session.onReady(() => setReady(true))
    return () => {
      off()
      session.attach(null)
    }
  }, [session])
  if (!WebView) return null
  const close = () => session.close()
  const top = (insets ? insets.top : Platform.OS === 'ios' ? 44 : 0) + 8
  return (
    <View style={styles.screen}>
      <WebView
        ref={page}
        source={{ uri: session.url }}
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={(request) => gameAllowsNavigation(session.origin, request)}
        injectedJavaScriptBeforeContentLoaded={gameBridgeScript(Platform.OS)}
        onMessage={(event) => session.receive(event.nativeEvent.data, event.nativeEvent.url)}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        setSupportMultipleWindows={false}
        bounces={false}
        overScrollMode="never"
        style={styles.page}
        containerStyle={styles.page}
      />
      {ready ? null : (
        <Pressable
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel={popupTexts().close}
          hitSlop={8}
          style={[styles.close, { top }]}
        >
          <Text style={styles.closeText}>×</Text>
        </Pressable>
      )}
    </View>
  )
}

/** Модалка игры; новая сессия — новая страница в той же модалке. */
export function GameModal({ session }) {
  return (
    <Modal
      visible
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => session.close()}
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape', 'landscape-left', 'landscape-right']}
    >
      <GameScreen key={session.id} session={session} />
    </Modal>
  )
}

/**
 * Хост показа: регистрируется, пока смонтирован, и рисует игру, если он верхний. `popupEntry` — запись
 * попапа v3, в модалке которого хост (`presenter` по нему узнаёт, что модалку попапа нельзя убрать
 * из-под игры).
 */
function GameHost({ popupEntry = null }) {
  const token = useRef(popupEntry === null ? {} : { popupEntry }).current
  const [, setVersion] = useState(0)
  useEffect(() => {
    const unsubscribe = subscribeGames(() => setVersion((value) => value + 1))
    const unregister = registerGameHost(token)
    return () => {
      unregister()
      unsubscribe()
    }
  }, [token])
  const session = currentGame()
  if (!session || session.closed || topGameHost() !== token) return null
  return <GameModal session={session} />
}

/** Слой `<SdkPopupOverlay>`: игра поверх приложения. */
export default function GamesLayer() {
  return <GameHost />
}

/** Хост внутри модалки (плеер сторис, попап v3 — `popupEntry`): игра встаёт поверх неё. */
export function GameNestedHost({ popupEntry = null }) {
  return <GameHost popupEntry={popupEntry} />
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)' },
  page: { flex: 1, backgroundColor: 'transparent' },
  close: {
    position: 'absolute',
    right: 8,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: '#ffffff', fontSize: 28, lineHeight: 32 },
})
