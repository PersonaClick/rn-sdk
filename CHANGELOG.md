## 5.1.5 (2026-12-29)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **events:** each SdkEvents subscription is its own, so unsubscribing one leaves another with the same callback (dfc27a8)
* **games:** a game that replaces a game is drawn as a new page in the same modal — on iOS the new modal did not come up while the old one was leaving (6bddc71)
* **games:** cancel pending opens on close and host removal (c0f9fa9)
* **games:** revalidate replacement after close callbacks (53615fb)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **popups:** "Copy" of a banner of a group shows its toast — the layer of <SdkPopupOverlay> keeps a toast at its root for the banners on the app's screen, which have no root over the screen of their own (0197a41)
* **popups:** a banner group of the priority rotation draws each banner as its own view, so the banner that takes the place of another one sends its show and counts its frequency, and the form of the previous one does not move over to it (ae59150)
* **popups:** a banner of a group stops checking whether it is on the screen once it is seen — the check ran every second for as long as the group stayed (2678a34)
* **popups:** a carousel of banners keeps its page when its width changes (a rotation) — the scroll offset follows the new width (7958bf3)
* **popups:** a popup of a trigger whose promo code and images came after the app left its screen, went to the background, dropped it from the list or switched the popups or their automatic presentation off is not shown, sends no show and spends no frequency; a popup of every screen is checked for the screen opened meanwhile (eb8da45)
* **popups:** a popup or a banner closed before it was shown — a countdown that ended on a page of a carousel nobody looked at, or at once — sends no close, as it sent no show (4b7a7ed)
* **popups:** a popup the new list sends unchanged stays the same object, and a banner group keeps the banner whose key and design are the same, so a list refresh no longer prepares the group's banners anew — the wheel keeps its prize and promo code, the form-first wheel remembers the sent form and sends no second prize (9a1939a)
* **popups:** account for combining marks in promo codes (2c614d3)
* **popups:** count the first carousel swipe movement (553306c)
* **popups:** distinguish promo codes joined by dots or plus signs (65b0836)
* **popups:** recognize Unicode promo code boundaries (b0981c0)
* **popups:** reset edge drag and touch pause when gesture transfer fails (b732f6a)
* **popups:** the layer draws the record of the engine itself, not a copy — a popup drawn anew (a toast moving into a modal) keeps the wheel's prize and its promo_code set after the show (6ec36a1)
* **popups:** the popups and banners of one promo code list prepared at once wait for one promo_codes/fetch instead of sending one each (17e58a1)
* **popups:** treat keycap emoji as promo code boundaries (2eaa976)
* **popups:** while a game of the SDK holds the screen — it opens, is open or its modal is still leaving — the popups v3 of triggers and the manual ones wait without show and come up after it if they still fit (the same screen, the foreground, the list, frequency and limits), and the old in-app popups wait too; the game of a popup's button comes up at once in the popup's modal, the popup closes with close only once the game is on the screen and follows its fallback link if the game does not come up, its empty modal stays under the game until the game is gone, so iOS no longer loses a modal over the game's one and keeps the slot taken; an opening gives up after 15 s without the SDK's did (3f65328)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** a back swipe on the first v3 story closes the viewer as the web SDK does, and so does one over stories with nothing to show, which are marked viewed; a valid background opacity of a v3 text block replaces the alpha of an #RRGGBBAA or rgba() colour, which keeps its own alpha without one; a link to a story with nothing to show passes it on (08ee2f1)
* **sdk:** a call made right after deleteUserCredentials waits until the wipe is over on both platforms — Android starts its wipe after the native call returns, so a tracking event accepted meanwhile was wiped with the forgotten customer, where iOS's tracking line keeps it for the next one; JavaScript now hands the calls made after the wipe to the native module once it settled, and a failed wipe holds back nothing (f32c632)
* **sdk:** a forward swipe on the last v3 story marks it viewed and closes the viewer, and a vertical swipe longer than 100 up or down closes a v3 viewer, as the web SDK does; the legacy feed keeps its edges and its swipe down (4159eeb)
* **sdk:** a horizontal swipe in a v3 stories viewer counts only by its length past 100, as the web SDK's swipeLength, so a short fast flick neither changes the story nor closes the viewer at the first or last one; the legacy feed keeps 60 and the fling (3d7cf6d)
* **sdk:** a native deleteUserCredentials that fails no longer leaves the shop's JavaScript calls waiting — the device id, the session and the queue's state taken before the wipe come back, unless the native SDK told another device id meanwhile, and the calls made while it ran go with the customer they had (90b82bc)
* **sdk:** a push's code and type are strings wherever the SDK reads them — PushPayloadParser.typeAndCode writes a number as one, as the iOS parser does, and reads an id sent as { id } — and the default tap handling reads the push's event as it came, an APNs object or an FCM JSON string, and takes a direct APNs push without a message id as its own push, by its src, instead of the first push kept (c7c4119)
* **sdk:** a registered shop's push is drawn at once — its delivered event goes as it comes and is not waited for before the notification, opened follows delivered, and the headless task waits for the two at most ten seconds, so a request that hangs neither delays the push nor holds the task (e6dc838)
* **sdk:** a server popup of the native SDK is shown as it comes, since Android 2.55.0 and iOS 3.41.0 hand it over once its delay passed, so it no longer waits its delay twice; a popup this JavaScript gets itself, without the native module, still waits it (3ce8f0f)
* **sdk:** a server popup the native module held reaches its own shop — JavaScript keeps one subscription for every shop's popups and hands each to the listeners of its shop, and a popup no listener of its shop hears yet, the native replay to the first shop's listener among them, waits up to a minute for that shop's instance instead of being dropped; a released shop's held popups go (ec7155d)
* **sdk:** a shop registered without an instance sends the push events JavaScript sends for it to its apiDomain — PersonaClick.register hands the shop's hosts to the requests at once, as its instance will, and leaves a live instance its own (c86f97d)
* **sdk:** a skipped v3 stories slide is passed forward with its segment filled and stepped over backward without a new view, a start on it moves to the next shown slide, a story with nothing to show is passed and marked viewed while it stays in the bar, the viewer that has nothing to show closes without an empty screen, and back on the first slide of the first v3 story closes the viewer as the web SDK does; the legacy feed keeps its restart (b0a990a)
* **sdk:** a stories poll counts as answered exactly as hasAnswer of the web SDK — any non-empty option_ids, a non-empty text string or a rate that is a number — a saved answer that cannot be read is removed as an expired one is, and tests pin the order: a fresh feed's answer, then one sent in this process, then the saved record (645047c)
* **sdk:** a v3 product slide shows only its own buttons, without the kit's product button, and a v3 slide whose type is neither image nor video and that has no product is skipped without a view, as the web SDK does; the legacy feed keeps both (ce42e78)
* **sdk:** a v3 stories text block whose background opacity is the number 0 or false paints its colour opaque, as calculateOpacity of the web SDK takes any falsy opacity for none; only the strings 0 and 0% make it transparent (d50dabc)
* **sdk:** a vertical swipe closes a v3 stories viewer only by its length, past 100 up or down, as the web SDK does; a short fast flick no longer closes it, and the legacy feed keeps its rule (cdd3ca7)
* **sdk:** every promise of the Android module settles whatever its native call throws — the body of each method with a promise rejects with invalidArgument on any exception, as iOS does for an unexpected error, and a result the maps cannot hand over rejects with decoding — so the shop's start and the calls that wait for it can no longer hang (2d094c3)
* **sdk:** flush and deleteUserCredentials keep the order of the tracking calls around them — on iOS both run on the shop's tracking line, as Android's queue orders them, so a flush sends the events sent before it and a wipe takes them while the events sent after it wait for the next customer, and JavaScript hands both to the native module one step after the start, as a namespace's call, so a call made after them no longer overtakes them (8351d64)
* **sdk:** flush resolves with nothing on both platforms: Android's module answered null (cf349fb)
* **sdk:** getProbabilityToPurchase asks API v3 on the account host and reads the prediction from payload: the old path answers 503 (c1350f4)
* **sdk:** on Android the popups held while JavaScript could not hear them go to it in the order they came (703c772)
* **sdk:** on iOS a shop's tracking events reach its queue in the order JavaScript sent them: each waits on the shop's line for the one before it to be accepted or refused instead of starting in a task of its own, the banners, popupShown, the raw queue event and setSource with them; a refused event holds back none, and releaseShop drops the shop's line (4173090)
* **sdk:** paging a v3 stories viewer keeps 60 or a fast flick, as the platforms' pagers do; only the closing swipes — back on the first story and forward on the last — need a length past 100, as the web SDK (8147c35)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** popups v3 start on the native SDK: the engine the host turned on before the init hears that the native instance is ready, once per device id, and takes the next customer's list after deleteUserCredentials; the native SDKs do not pass popups_v3 of /init, so it starts with ignoreInitFlag only, and the log says so (542bf7b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **sdk:** recommend, search and tracking send the device's A/B segment, as Android, iOS and the JS SDK do; a recommender block under an A/B test no longer answers an error (f6c1954)
* **sdk:** review() without a channel sends the channel of the app's platform — android_app on Android, ios_app on iOS — where 4.x read the stream and sent ios_app for any stream but android, the default react-native too (ee8700f)
* **sdk:** Segment.type is a string on both platforms, empty when the server gives a segment none, as Android 2.55.0 and iOS 3.41.0 have it, and the module's maps take the native models whose agent message id may be null and whose agent product reason is never null (7cd7d3e)
* **sdk:** stories.get hands over a slide's and a text block's style the block does not set as "", as the contract and both native SDKs have it, in place of null (d659a31)
* **sdk:** text blocks of a stories slide start under the measured top of its body, so they no longer sit under the header row of a v3 slide (dc6e89a)
* **sdk:** the account's host by default is built from the API's address — the API's host with app. for api. — in place of the literal app.personaclick.ru, for the purchase prediction and for popups v3 alike, so the mirror's build, whose rules rewrite the API's address whole but would turn the literal into a host that does not exist, gets its own account host; the tests that pin the default host build it the same way (a51c7b6)
* **sdk:** the background opacity of a v3 stories text block is read as calculateOpacity of the web SDK — a number is a percent with or without %, so 0.5 is half a percent — and a colour with no opacity, or one out of 0–100, is painted opaque; the legacy feed keeps its fractions (a5f7b3a)
* **sdk:** the built-in texts of a stories poll are the web SDK's three English constants — Answer again, the send error and Send — replaced by the host's texts, the element's labels and, on a submit button, submit_label; the device and iOS preferred languages are no longer read for them (a8cac46)
* **sdk:** the built-in texts of a stories poll follow the language the user chose on an iOS device, not the app locale Intl reports, so an app without a Russian localization shows them in Russian on a Russian system; Android keeps the device locale (3eaf804)
* **sdk:** the colour of a v3 stories slide and the fills of a poll card are read by one parser — #RGB, #RRGGBB, #RRGGBBAA, rgb() and rgba() — and a slide painted by its background_color takes the kit scheme whose text contrasts more with it by WCAG, a translucent colour laid over the black of the viewer (d9c8740)
* **sdk:** the deprecated trackEvent sends what 4.0.26 sent — built as 4.x built it and handed to the native queue's raw push/custom entry, so a value or time with a fraction or past 32 bits is no longer refused — and tracking.custom takes time and value as whole 32-bit numbers on Android, iOS and without the native module alike, the range Android's native custom holds (3c663bb)
* **sdk:** the deprecated trackSource stores what 4.x stored — with the native module a source it takes goes there with the code as a string and replaces one kept 4.x's way, and a source the native SDKs do not take yet, slider, agent_search, an unknown type or an empty code, is stored in 4.x's keys instead of being dropped and moves to the native SDK at a later start once it takes it, within its 48 hours; what stays different is in Migrating to 5.0 (f876a21)
* **sdk:** the earlier data methods behave as in 4.0.26 with the native module too — they send their own requests from JavaScript with the parameters they are given and resolve with the server's answer and its errors as before, only the device id, the session and the A/B group are the native SDK's — pinned by a parity test against 4.0.26's requests and results; apiDomain and appDomain reach the JavaScript requests too (c670894)
* **sdk:** the header of a stories slide is drawn over the poll cards, its progress, close and share stay tappable when a card goes under them and its empty parts let taps through; a card keeps 16 from the sides and its bottom 16 above the sound button and products row when they show, else above the safe area (87767ca)
* **sdk:** the header row of a v3 stories slide takes the kit's SM Emphasized title and XS subtitle beside its 40 icon with a gap of 12, the same on all platforms (bcf32cc)
* **sdk:** the iOS module compiles on the old architecture without the codegen spec — PersonaClickNative.mm takes the spec, its conformance and getTurboModule only where the new architecture is on or the spec was generated, and is a plain event emitter otherwise, so the SDK runs in JavaScript there as the README says (cdce601)
* **sdk:** the popups of the native SDK's answers are shown by JavaScript as 4.0 showed its own — the native SDK draws none and hands each one over as the server sent it, so <SdkPopupOverlay> shows it, or the app's popupPresentationDelegate gets it, and it is reported shown through the native tracking; one that comes while JavaScript cannot hear it waits a minute for it (c8dd65a)
* **sdk:** the prediction's client_id is typed as the number API v3 sends (e7a6bfd)
* **sdk:** the push token 4.x kept in AsyncStorage goes to the native SDK on its start, unless the native SDK has it already — the app's push registration finds the kept token and sends nothing, so without this the native SDK never knew the shop's token, neither for getPushToken nor for its weekly resend (f122b69)
* **sdk:** the same answer gives the same models on Android and iOS — profile.get has an empty map for no custom properties, the server's [] too, profile.getOrders and its lines' products have null where a released model kept "" or 0 for none and taxFree false, a history message's campaignId is null for none and its statistics false, iOS reads an order product's discount as Android does and keeps its sales rate's shortest form — and the deprecated trackPurchase sends an attribution the two native purchases take differently, web_push_digest among them, as 4.0.26 sent it, through the native queue on both (e593b56)
* **sdk:** the SDK's Notifee background handler no longer replaces the app's — Notifee keeps one, so the SDK wraps notifee.onBackgroundEvent as it is imported and a handler the app sets afterwards runs beside the SDK's: both hear every event, the event's result is the app's, and the SDK's handling of its own notifications still runs when the app's fails (ddbbb91)
* **sdk:** the sound button of a v3 stories video shows once the video loads and has an audio track or the player cannot tell — an empty track list on iOS, built from the audio selection group, is not taken as silence — and is hidden only when Android confirms none; volume up unmutes only the open viewer, the button's choice alone is kept per shop, and v3 keeps its sound apart from the legacy viewers also without a shop (78e08f7)
* **sdk:** the typings of the v3 stories viewer carry its v3, positions, onSlideRestart, onStoryLeave and onHeaderPress props and the header element, and the gate test checks that each v3 prop of the viewer is typed and dropped by the kit (2f888d1)
* **sdk:** track() keeps its place among the tracking calls made around it — every call of the native module takes its turn when the app makes it and is handed over once the calls before it were, so a track whose fields are still being built holds the tracking.*, setSource and namespace calls made after it instead of being overtaken by them, and a call that fails holds back none (1ab9424)
* **sdk:** tracking in the story viewer no longer gets in the way of a tap: a product tap no longer throws a TypeError before its link opens, and a failed click or view no longer leaves an unhandled rejection (5ac1291)
* **stories:** a font of the project that the app registers later is found on the next showing (38337a5)
* **stories:** a widget's answer that comes after the visitor left its slide makes no goto_slide_id transition from the slide on the screen — the answer keeps the slide of the render it was given in (53e84fd)
* **stories:** posterWatch and setStoryState are declared before the render reads them — the media timeout of a slide under the poster watch and the dependencies of the stories' handle read them in their temporal dead zone (undefined once the build turns const into var) (c14f2a5)
* **stories:** the answers of the slide's widgets are kept on the device as the polls' and the web SDK's — 90 days under the shop, did, story and uniqid, read with the feed, written after an accepted answer and the previous one of a 409, the feed's answer winning and a saved one whose options are all gone dropped (5c83253)
* **stories:** the bar's cover videos pause while the bar itself is out of the window (27de49c)
* **stories:** the previous answer of a widget that a 409 returns brings its widget_score to the campaign as a new answer does, as in the web SDK, without widget_answer (2ef06a9)
* **stories:** the saved folder that comes after the visitor opened a story, or tapped the folder again, does not replace what is open (a8646aa)
* **ui:** a digit of the code typed where the caret was moved to goes after the typed ones, and an erase anywhere takes the last digit, so a caret dragged to the start can no longer put a digit before the others; the field keeps the caret at the end as before, a whole code pasted or filled in still replaces what was typed (ea693e5)
* **ui:** a failed read of the stored favorites no longer writes an empty list over them: the session keeps its changes in memory with a line in the log until deleteUserCredentials wipes the key; stored data that is not JSON is still replaced (480d091)
* **ui:** a group's feed shown again without a message of page 1: an older page on its way is dropped and asked for again when only page 1 was loaded too, it was made before the pages of the host shifted (613f958)
* **ui:** a group's feed shown again without a message of page 1: the deleted one has shifted the pages of the host, so the last loaded page is asked for again and nothing on their seam is lost; an older page on its way at that time is dropped and asked for anew (77a4791)
* **ui:** a group's feed: when the visible message is deleted, it leaves the list before the new come, so the nearest one left keeps its place; the docs say that a date is the host's text and is put right on the next showing after midnight; tests of the pages after the replaced feed and of the server's skipped pages from page 1 again (1eec2f5)
* **ui:** a hidden keyboard ends the typing of a number field (69d1741)
* **ui:** a kit product with a ready string price or imageUrl keeps its price and picture in the favorites even with a field the API also has (currency, picture, uniqid); only a numeric price or API fields without the kit's go through the API mapper (3d14d47)
* **ui:** a late answer no longer acts on a screen the host has covered: Create an account is off while the code goes, the code field takes the focus and the keyboard only on the screen on display (an answer that comes while it is hidden changes the step, the focus waits for the next showing), and the resend countdown ticks only there, counted from the clock when shown again; the kit's link takes disabled (48c4cf7)
* **ui:** a long label of the checkbox wraps in the width of its row with the box at its first line, instead of running past the edge (8fee46d)
* **ui:** a new value the host gives a row of its own on the subscriptions screen replaces the value saved there for good, so the host's later return to the former value shows instead of the saved one (159f380)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** a tap on the input field's end icon, as the rosette of a verified phone or e-mail in Personal info, focuses its field as a tap on the field does; nothing while the field is off; the icon is still an image for the screen reader (f67dfae)
* **ui:** a throwing validatePhone or formatPhone of the host is logged by its kind only, in the login, the registration and Personal info, never by its text, which may hold the phone (ea7a30b)
* **ui:** a totals row's value takes at most half of the row and wraps to the right, the label keeps the rest and at least a quarter, so a long value or a large font no longer squeezes the label out or runs past the edge (aae3c2b)
* **ui:** after ok the code step stops as well as locks: the countdown stands at the number the answer found, the code field gives up the focus and the keyboard and takes neither when the screen is shown again, also after a wrong code had left the focus waiting; the resend and the check share one busy state, so a resend's answer can come neither during a check nor after ok, now tested on both cases of the iOS review (bce2e6b)
* **ui:** an answer of the save that comes after new data of the host is read: the toast and onSaved as for any answer, and the host's data stay on the screen as the baseline with its marks; a host that writes the saved values itself and gives them as a new profile before it answers no longer loses Changes saved (1459273)
* **ui:** an order card keys its product previews by their place and id, so two lines of one product in an order are two previews with no duplicate keys (92a8029)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** balance of the account screen's loyalty card is required in the typings and the JSDoc, as on the other platforms; an empty string still leaves the card's header without it, and nothing changes at run time (b738544)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** dots are bars by default, the carousel block has paddings of 16 and its cards scroll to its edges (ee9616f)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** login and registration as on the other platforms: an empty cell of the code field shows "_" in Text/Hint; check-rosette in Brand on the code step and on success; the resend row of 28 with a Brand link instead of a ghost button; the code step 16 under the title; the screens give the host goBack() for the swipe of its navigator (code → phone or form, success → Continue) (28fbf4f)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** messages of a group shown again: page 1 is the truth of its stretch — an unknown message takes its place, a deleted one goes, the older pages stay; a known message with another date (midnight has passed) replaces the feed, so no old "Today" stands over "Yesterday"; the list always holds the visible row and goes to the new within 16 of the bottom, so iOS does not jump by a row it remembered; the date is a part of its message's row; the feed ends after five pages of repeats; "Mark all as read" done after the customer left and came back loads the groups again (8b40365)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** Next of the registration's form goes Name → Phone → E-mail with the keyboard up instead of closing it, Done on the e-mail closes it; the kit's input field gives its focus() and blur() through a ref and passes the host's submitBehavior, none by default as before (00ba271)
* **ui:** on Android a long press on the empty code field offers Paste again: the caret and the selection handles are transparent instead of hidden, as a hidden caret turns off the EditText's insertion controller and with it the Paste menu; iOS still hides the caret, the digits still go to the end (06b062d)
* **ui:** on Android drawn edge to edge, where the keyboard no longer shrinks the window (targetSdk 35+), the personal info keeps room under the keyboard at its bottom while it is open: the part of the screen under it, from the keyboard's top on the screen and the screen's place below the status bar; Save stands above the keyboard, the scroll gets lower and keeps the focused field, its error and Confirm e-mail in view; none once the keyboard goes, none where the window shrank itself, none on iOS, where the scroll's automatic insets do it (2fdcd64)
* **ui:** on Android drawn edge to edge, where the keyboard no longer shrinks the window, the login and the registration keep room under the keyboard at their bottom while it is open, as the personal info: the registration's Sign up and the code step's Confirm can be scrolled to with the keyboard up, the focused field and its error stay in view; none once the keyboard goes, none where the window shrank itself, none on iOS (0c452d3)
* **ui:** one sign-in and one registration per screen: after ok the code step is locked for good (the field, Confirm and the resend off, no second check), onSignedIn and Continue's onRegistered come once, and back after them does nothing and is not the host's, so a press while the host leaves the screen neither checks the code again nor goes back twice; the UI Kit puts a new screen in place of one done (1be69fe)
* **ui:** only a kit button's label next to an icon stays on one line with an ellipsis; a label without an icon wraps onto the next lines as before, so long story and popup button texts from the admin panel are not cut (d37e7a6)
* **ui:** order totals with only the total draw one divider above it, not two in a row; a divider stands only between parts that are there (e67a83a)
* **ui:** Personal info: a changed phoneVerified or emailVerified is no new data of the host, it changes its own check only; the fields, the customer's edits, the errors and the baseline stay, so confirming the e-mail keeps an unsaved last name; a mark the host changes while the save goes wins over what ok would set, the saved form still becomes the baseline; only a new profile replaces the fields; the docs say so (db5a9f3)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** Retry of an error of the orders, the subscriptions and the catalog stands in the middle under the text, not at the start of the column, where the kit's button keeps (061e5fc)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** TalkBack reads the digits of the code once: on Android the code field's text input has no accessibilityValue, which RN adds to the label's content description while the field's own text is the same digits; iOS keeps it, set on the text field itself (d75279c)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** the account's avatar takes its initials from the words of the name that have letters: a customer signed in by phone, whose name is the phone, gets an empty avatar, not "+(" (b4fc916)
* **ui:** the active list segment of the title's switch is the plain list icon (83c89fc)
* **ui:** the border of an order card takes its place, the paddings count from it (43b42c6)
* **ui:** the catalog spaces its parts by 16 and shows nothing found as the state with the magnifier (a5206ca)
* **ui:** the category title follows Figma: angle back, a title of 20/32, the view switch in the results row, hint crosses on the tags (9a77826)
* **ui:** the check-rosette 80 on the code step of the login and the registration and on the registration's success is Semantic/Success, the token of the personal info's verified mark, no longer Brand/Primary; the icon's shape, the buttons and the links stay as they were (6f59fc1)
* **ui:** the checkbox stands in the middle of its label's first line at any font scale: the line of 20 grows with the system's font and the box of 20 does not, so the box goes down by half the difference (3 at 1.3), and a smaller line goes down instead; a one-line label stands as it did before the label wrapped (9fcf621)
* **ui:** the chevron of the accordion is Text/Hint, its row is a button with a touch area of 44 (18d1d61)
* **ui:** the corner of a review photo that removes it is 28 and leaves the middle to the photo; the bin stands in the outer corner of its plate (c7c793f)
* **ui:** the cross of a primary tag is Text/Light Hint, the cross of every tag has a touch area of 44 (f1ae68a)
* **ui:** the cross of the filters title is Text/Hint (4c16ea7)
* **ui:** the cross of the in-app popup is Text/Secondary and has a label (5996263)
* **ui:** the dropdown stays off the system bars, a disabled toggle fades as one layer on Android, a long cart count grows away from the cart icon (3931d97)
* **ui:** the favorites card button says "Add to cart" by default and is drawn only with onProductAction; a null text takes it off, a text without a handler no longer draws a dead button (273fb47)
* **ui:** the feed of a message group: the date is over its messages again, not under: a row is one element, as the cell of an inverted list stacks its children from the bottom up (1783585)
* **ui:** the form of a review scrolls inside a scroll of the host on Android too (bc2c643)
* **ui:** the grid and the list of the products block have the paddings of 16 of the carousel (2713fe3)
* **ui:** the grid and the list of the products block keep their side paddings inside a list of the host (47e0575)
* **ui:** the header of the loyalty card keeps 20 between the logo and the balance (64ac04a)
* **ui:** the inactive bars of the dots are Semantic/Neutral Subtle (5dbc26d)
* **ui:** the input field's end icon is no stop of its own for a hardware keyboard and is off with its field, so the screen reader offers no action on an off field (d505d06)
* **ui:** the labels of the loyalty card are Regular, as in Wallet/Label (54f63f7)
* **ui:** the last card of an odd products grid keeps its column, an empty cell stands beside it instead of the card stretching across the row (9b51c4a)
* **ui:** the modal and alert bars have top corners of 24 and the alert's icons fade to 65 %; the drawer's back icon is Text/Secondary and its cross Text/Hint, as is the page title's cross (1e92b51)
* **ui:** the modal bar takes the dark palette in both schemes, and so does the kit inside it (6bd51e6)
* **ui:** the new review: Send review waits for the photos being picked; the menu and the photo viewer close with the screen, the product and the send, and do not open by themselves; another instance is the form anew. The reviews screen can be loaded again by its ref (28cc3c4)
* **ui:** the orders screen without a loader shows the Loader, not "no orders"; a loader given later makes the first load with the Loader and, when it fails, the error with Retry — only a list the host's loader answered stays through a reload and hides a reload's failure (3294213)
* **ui:** the orders screens as on the other platforms — the totals component is PersonalizationOrderTotalsView (PersonalizationOrderTotals is the data) with a value tone per row (success / warning / danger from the kit's Semantic, neutral by default), an emphasized title and the note in Text/Hint; the quantity badge comes from `quantityText` (was formatQuantity); an empty tab is a short hint text in the middle; the order screen's delivery is Text/Hint; a loader given to a shown screen that has not loaded with one loads at once; a kit button's label stays on one line and ends with an ellipsis when the button is narrowed, so three buttons fit the order screen's panel (c20f6c5)
* **ui:** the personal info after the review: a phone the customer did not change goes to save, onSaved and validatePhone as the host gave it, not as formatPhone shows it, and the raw one typed by hand is no change either; new data of the host are its raw values, so a formatPhone that comes later or shows otherwise re-formats an untouched phone only and keeps the edits; while a save goes the fields take no text, also one the keyboard commits after the tap, and the names have no autocorrection; onSaved, onError and the texts are the host's at the answer; Save with errors focuses the first field with one; a throwing onConfirmEmail does not break the screen, and the host's error text is shown but only its kind is logged; with the keyboard up, an error under the focused field and Confirm e-mail that comes while typing are scrolled above the pinned panel, as the content grows; the docs say that the same phone typed in another format stays as typed (32637ec)
* **ui:** the picture of a search suggestion is rounded by 12 (fc3c595)
* **ui:** the product card follows the master component: rounded image, the discount at the bottom left, the old price of 14/20 (8058c6f)
* **ui:** the product image is rounded by 12 on its own, as Image/Product photo (6394138)
* **ui:** the results and category screens have no padding above the title (c89c159)
* **ui:** the room under the keyboard is measured again on the screen root's layout while the keyboard is up and when the window changes, so a host that lifts the screen itself (KeyboardAvoidingView, its own inset) gets no hole and a rotation keeps no stale room; the place comes from measure against the keyboard's top on the screen, with no status bar's height, right with the bar hidden and in landscape; never more than the keyboard's height; a root that grows with its own padding is not measured again; a screen opened with the keyboard up takes Keyboard.metrics(), for the room and for the focused field; the docs say a keyboard changing its height without closing is not followed (65972fb)
* **ui:** the search results title has a padding of 8 at the bottom, the category one none (fe4c557)
* **ui:** the section title is 20/32 as in Title/Section (ad759f6)
* **ui:** the status bar of the photo viewer is light on Android too (33882b6)
* **ui:** the subscriptions screen asks check() only on its first showing and on a showing after a failed load, so unsaved changes outlive a screen on top (screenOpened still on each showing); a device the server does not know (check() rejects with the SDK's http 400, "Client not found") is all switches off with a working Save instead of the error; the Saved and save-error toasts show at the top, clear of Save and the warning (3bc06f7)
* **ui:** the subscriptions screen remembers the device id its check() was loaded for and, on a showing for another one or for none (deleteUserCredentials), asks check() again and drops the unsaved changes, so a screen kept in a stack or a tab no longer shows the former customer's switches (cbf0690)
* **ui:** the tail of a message mirrors from right to left (da7b0a2)
* **ui:** the text of the empty state is 18/28 (fe2eba0)
* **ui:** the toast's text has a line of 22, higher than the font, and the pill 14 above and below instead of 16: one line stays 50 high, as 16 + 18 + 16 of the mock-up, and Android no longer cuts the tails of g, p, y on the last line, of a toast of one line and of two, nor the ring of Å at the top (c512e72)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0
* **v3:** preserve slide input compatibility and handle popup lifecycle races (919754a)


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a native module brings a shop up on the native Android and iOS SDKs' new core and tells JavaScript its state, device id and session; nothing in the SDK's JavaScript uses it yet (8c8c082)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** a shop whose app names no stream runs as react-native on both platforms, as the contract has it — the native SDK starts it so, and the requests JavaScript still sends for it carry it, a registered shop and its push sent from JavaScript too; an app's own stream is kept, and without the native module the SDK sends what 4.x sent (8b03e27)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** on Android a tracking call settles once the native queue took the event, as on iOS: the module tracks through the bridges' tracking.queued of the Android SDK, pinned to its commit until v2.54.0, so an event the server refuses later no longer rejects it, and a tracking promise resolves with nothing on both platforms (cfebe5e)
* **sdk:** on iOS the notification history carries what it carries on Android — the module hands the answer's status and each message's channel, campaignId and statistics as Android's does, on the iOS SDK pinned to its revision until 3.41.0 — and the types say a message's fields are on both platforms and its statistics are booleans (5ba04f4)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** slider and agentSearch reach the native SDKs as their bridge-only raw sources — NamespaceArgs.sourceOf builds them with TrackingSource.fromWire on Android and TrackingSource(rawType:code:) on iOS, so an event's source, setSource and a purchase's recommendedBy go with slider and agent_search instead of being refused; the deprecated trackSource hands them to the native SDK and a start moves a stored one there, track sends them through the native tracking methods and trackPurchase through the native purchase (3679a3f)
* **sdk:** stories from the v3 feed behave as the web SDK's, drawn with the kit — media is decided by type, background_color paints a slide without media too with the kit scheme following it, text blocks default to the kit body size and read text_bold and text_italic, the header element shows its icon, title and subtitle and a tap sends click and opens its link, a button without a link only sends click, a story opens at the feed's start_position or where it was left in the session and its ring follows the feed's viewed and leaving it forward, view goes again on a restart of the first slide, the mute choice is kept on the device per shop and the button shows only for a video with sound, the share link is the slide's or the campaign's as is, and copying a promo code sends no click; the legacy feed keeps the kit's rules (c52edbe)
* **sdk:** stories v3 polls work as the web SDK's — an answer is kept on the device for 90 days under the shop, did, poll type, code, story and slide, read with the feed, written back to the feed element and to the device after a send, the feed's answer winning over it; a scale whose band asks a question asks it after the rate with a 5000-character comment sent as a second review of the same rate, then shows the band's success; answers and reviews carry source_type stories with the story and slide ids as strings instead of story_id and slide_id; the card shows what the web card shows in the kit's look, the scale coloured with the kit's Danger and Warning, placed at y_offset and lifted 16 above the slide's bottom; built-in texts follow the device language (f927be9)
* **sdk:** stories v3 requests carry the identity of the web SDK — the feed, the story by link and the events send shop_id, did, sid of the native session, segment as the device's A/B group (empty when unknown), stream (react-native when the shop names none) and testmode=true while the test mode of popups v3 is on; poll answers and reviews send the same without segment, and an event's story_id is a number when numeric and its slide_id a string (9fce785)
* **sdk:** the instance has flush, release and deleteUserCredentials of the contract: release stops it for good and every later call rejects with notInitialized, deleteUserCredentials forgets the customer in the native SDK and in what JavaScript still keeps — its device id and session, the stored identity, the source, the push token's date, the recent searches — and the push token goes to the next device id; without the native module JavaScript does the same itself (d530f2c)
* **sdk:** the namespaces are typed for apps — sdk.products, sdk.search and the rest with the contract's models, the earlier methods marked deprecated with their replacements — and notifications.setPushToken reports the provider the token was registered with (b0f1077)
* **sdk:** the namespaces' models are the contract's — a field the contract always fills is typed without null in stories, sliders, loyalty, reviews, the search agent and the product counters, clientId of the purchase prediction is a string, an order's sums are strings and its line's product an OrderProduct whose fields may be null, Query, ColorFilter, SizeFilter and ProductCounterTriggers are named, loyalty's currentTime is HH:MM, and on both platforms stories.get gives null for the style a block does not set and the search agent an empty reason for a product without one (bdf1ff4)
* **sdk:** the native module calls every namespace of the native SDKs (Android 2.53.0, iOS 3.40.0) through typed methods and hands their models to JavaScript as maps with the contract's field names; nothing in the SDK's JavaScript uses them yet (ef80133)
* **sdk:** the native module flushes, releases and forgets a shop's customer on the native SDKs — flush, releaseShop and deleteUserCredentials take the shop and settle as the native methods do, and a released shop is no longer told to JavaScript; nothing in the SDK's JavaScript uses them yet (8fa9e55)
* **sdk:** the native module starts a shop through the native SDKs' bridge entry (Android 2.52.0, iOS 3.39.0) and hands over the A/B group JavaScript kept; the stored group follows the native one (6353277)
* **sdk:** the package is 5.0.0-0, so the merge's patch bump publishes 5.0.0 (401f444)
* **sdk:** the package is 5.1.0-0, so the merge's patch bump publishes 5.1.0 (81c0ef2)
* **sdk:** the pushes match the contract — PushEvent is also the type of an event, delivered, opened, clicked or closed, PersonaClick.handlePush resolves with the shop the push went to or null and tracks nothing for a push without id and type, notifications.setPushToken takes hms on Android and refuses apns there as hms on iOS, and notifications.getHistory resolves with NotificationHistory, the server's status and the messages, an empty text of a message null on both platforms (bb55427)
* **sdk:** the rest of the contract closes in the bridge — notifications.setCallbacks and PersonaClick.setPushCallbacks hear each push the SDK handles as PushPayload once its event was accepted, once per event of a message, and onToken the tokens its own registration gets; getPushToken also knows the token the native SDK kept from an earlier start, read with the shop's snapshot; PersonaClick.setLogHandler hands the app the native SDKs' log messages as SdkLogMessage through the module's PersonaClickLog event; sendAdvertisingId reaches the native config; slider and agentSearch go to the module, which refuses them in NamespaceArgs.sourceOf until the native SDKs have them; an agent message without an id keeps a null one and a loyalty level without a code is none; Product, ProductCategory and ProductsListResponse are the contract's and 4.x's take the Legacy names; popupPresentationDelegate and the deprecated initPush are declared; the console log of requests comes only with debug and never carries the request's data, the push token or the /init answer (b4fa4a3)
* **sdk:** the root is the contract's — PersonaClick.instance and PersonaClick.register beside the released getInstance and registerShops, a lookup the app gets wrong throws a PersonaClickError of type unknownShop or ambiguousShop that the released UnknownShopIdError and AmbiguousShopError extend, initialize of a live shop returns it and keeps its configuration, the instance has shopId, deviceId and sessionId null while there is none, state and onStateChange, and PersonaClickConfig takes logLevel with debug as its deprecated form, deviceId, sendAdvertisingId, enableAutoPopupPresentation, needReInitialization and storageKey for the native SDK (777c2ea)
* **sdk:** tracking.purchase takes the contract's PurchaseTrackingRequest — the order and its PurchaseItem lines without quantity, the attribution as the call's source — and hands the native SDK, or the request sent from JavaScript, only the contract's fields with a warning about the others, while the deprecated trackPurchase takes 4.x's request as LegacyPurchaseTrackingRequest and sends it whole as before (8e0903e)
* **sdk:** TrackingSourceType has slider and agentSearch, as the contract has them — without the native module they are sent, with it an event or setSource with one is refused with invalidArgument before the module, since the native SDKs' TrackingSourceType has neither yet, and the earlier track with such a recommended_by goes through the native queue as it is (cd7011e)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **sdk:** with the native module a shop runs on the native SDK: its init, device id and session come from it, and tracking goes through its queue on disk — the contract's tracking namespace and the earlier track methods alike (bcb1e61)
* **sdk:** with the native module every namespace of the contract is sdk.<namespace>.<method> on the native SDK, tracking calls the native tracking methods instead of building its events, and the earlier methods delegate to the namespaces with the results they gave (a597a60)
* **sdk:** with the native module the push events and the token go to the native SDK — the events through the shop's queue once per message, with the A/B group and no session, the token by the week's rule with platform and push_provider as the platform has them — and a push of a shop not started in the process through its native push handling on Android; receiving stays in JavaScript and now installs its handlers before the permission and the token, tracks a dismissal as closed and a tap also when the app's callback takes it, keeps the push's own data in the notification it draws, reads src of a direct APNs push, and sets a background handler as the SDK is imported (08a1af6)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui): fillCode(code) of the login and the registration screens for a code the host got itself (SMS Retriever, User Consent:** on the code step it is input, the digits into the cells and a whole code checked at once; nothing on another step, while the code is checked or after ok, and the same code again is not checked again (454cc0b)
* **ui): the login and the registration take codeLength, the digits of the code (6 by default, as before:** as many cells in the code field, Confirm on and the check sent once all are typed, fillCode takes as many; not a number or less than 1 is 6, a fraction goes down (baa1067)
* **ui:** a product card takes a heart in the corner of its image, the lists, the recommender block and the results screens the ids of the favorite products; without onFavoriteChange nothing changes (b0dcadb)
* **ui:** an icon-only button is a square — LG 48, MD 40, SM 32 with the icon in the middle (f873729)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** deleteUserCredentials wipes the shop's favorites with their removal marks, as the kit's search history; an open favorites screen goes to its empty state and a block answer of the former customer is dropped (486ac26)
* **ui:** design system tokens and base components (525e59d)
* **ui:** dots as bars, the product gallery and the photo viewer use them (00b5921)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** favorites on the device — PersonalizationFavorites.of(sdk) sends wish / remove_wish and keeps removal marks, PersonalizationFavoritesScreen merges the optional favorites block and reports the screen code "favorites" (3a6e3c9)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** login and registration by an SMS code: the kit's code field PersonalizationCodeField, the screens PersonalizationLoginScreen and PersonalizationRegistrationScreen, the codes from the host's PersonalizationAuthSource with the answers PersonalizationAuthResult (04cd187)
* **ui:** messages screens: PersonalizationMessagesScreen — the groups of what the shop has sent, with the unread and "Mark all as read" — and PersonalizationMessageGroupScreen — a group's feed by date, opened at the newest, older pages over it; the data come from the host's loadGroups and loadMessages(page); PersonalizationMessage takes an optional onPress (e651136)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** PersonalizationAccountScreen — the account main screen of the kit: the host's profile (initials from the name, the pencil with onEdit) and loyalty card ("bonuses", "LEVEL", loyaltyCardProps for fine-tuning), the menu Orders, Favorites, Messages, Reviews, Subscriptions, Log out — an item only with its handler, badges above zero, no arrow on Log out, which only calls onLogout; the screen code "account" (4fb19b5)
* **ui:** PersonalizationCartBar — the total of the cart (cb838c9)
* **ui:** PersonalizationCartItem — a product of the cart; a number field hands over the typed value when the typing ends (213b935)
* **ui:** PersonalizationCategoryCard (421096b)
* **ui:** PersonalizationDrawer — a full-screen menu of categories (367a600)
* **ui:** PersonalizationDropdown — a single choice menu under its anchor (f07822e)
* **ui:** PersonalizationFieldLabel and PersonalizationFieldMessage; the input field takes a label, a message and the error look, the number and password types, and draws its icons as designed — the magnifier Text/Secondary, the cross and the arrow Text/Hint (99ffb29)
* **ui:** PersonalizationHeader, PersonalizationProgressBar, PersonalizationState and PersonalizationMenuItem; a button is a button to the screen reader and takes its label (1ac0410)
* **ui:** PersonalizationHeartBadge, PersonalizationRatingFull and PersonalizationReviewStars (b1bf5e6)
* **ui:** PersonalizationMessage — an incoming message (1206b9c)
* **ui:** PersonalizationMessageGroup (bda5251)
* **ui:** PersonalizationOrderCard (0892ff8)
* **ui:** PersonalizationOrderProduct (e2f8077)
* **ui:** PersonalizationOrdersScreen and PersonalizationOrderScreen — the account's orders from the host: the list loads them through loadOrders on each showing (the loaded list stays while it reloads and when a reload fails, onError), Current / Finished tabs by `finished` on a full-width button group (Finished when there are no current ones), the kit's order cards, State with "Place an order" when there are none; the order screen with its head, products, the new PersonalizationOrderTotals block and a pinned Repeat / Return / Cancel bar, each button only with its handler; screen codes "orders" and "order" (8edb38b)
* **ui:** PersonalizationPageTitle, PersonalizationSectionTitle, PersonalizationMessageDate, PersonalizationModalBar and PersonalizationAlertBar; the typings are checked to declare what the kit exports (a955e88)
* **ui:** PersonalizationProductGallery — the pictures of a product (7043b3e)
* **ui:** PersonalizationProductReview (34a6294)
* **ui:** PersonalizationProfileCard (e669858)
* **ui:** PersonalizationProfileEditScreen, the customer's personal info: the avatar of 80 with the initials of the first and the last name, First name (required), Last name, Phone (may be empty; a non-empty one is checked by validatePhone of the host), E-mail (optional, x@y.z) as fields MD with labels 16 apart, Confirm e-mail with onConfirmEmail of the host, and Save pinned in a panel of 80; no password, as the kit signs in by an SMS code. The data are the host's profile with phoneVerified and emailVerified, a filled check rosette in Semantic/Success at the end of a verified value while it is unchanged; Save is on with a change only, checks the fields, then save(form) of the host once, with the fields off: ok is the toast Changes saved and the new baseline, error the toast of its message or the kit's text; an answer after the screen is gone or after new data of the host is not read; new values of the host replace the fields. PersonalizationProfileSaveResult ok and error(message?); the popups code profile. The input field takes iconEnd, iconEndColor and iconEndLabel, an icon at the end of an input (322801a)
* **ui:** PersonalizationRadioGroup — a list of radios with a single choice, and its gallery entry (ec6a41e)
* **ui:** PersonalizationRatingBars (1ab0b80)
* **ui:** PersonalizationRatingSummary (fa66b61)
* **ui:** PersonalizationReviewedProduct (c573b9a)
* **ui:** PersonalizationReviewPhotos (7d7078d)
* **ui:** PersonalizationReviewPhotoViewer — the photos of a review full screen (da6396e)
* **ui:** PersonalizationStatus and PersonalizationAvatar (7cf85df)
* **ui:** PersonalizationSubscriptionsScreen — check() on each showing, toggles of the service, promo and other messages mapped to the API's flags, Save sends only the changed flags with the host's rows, Unsubscribe from all as an action, the kit's alert bar when the last service channel goes off, the screen code "subscriptions" (0505296)
* **ui:** PersonalizationToggle, PersonalizationRadio and PersonalizationRadioWithLabel (20f98cf)
* **ui:** PersonalizationUserReview (dc2a78a)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the action of the cart bar can be disabled (87446e8)
* **ui:** the avatar takes info, success, warning and danger grounds (580755e)
* **ui:** the badge takes primary, secondary, success and info, the button group text segments and the secondary view, the checkbox with a label the SM size; a disabled check mark is Text/Light Hint and the rating star Warning Subtle or Neutral Subtle (0fdac17)
* **ui:** the check-shield icon of the popup's icon view, shown in the gallery (07cc757)
* **ui:** the dots can stand on dark (9aba3f1)
* **ui:** the favorites' empty state shows the kit's outline heart, as in the mock-up, and the screen's title scrolls with the grid, as on the category and search screens (07b05ef)
* **ui:** the heart badge takes the LG size of 32 (3651ac2)
* **ui:** the icon view of the in-app popup draws check-shield when the host gives no icon (4ae842b)
* **ui:** the icons of the kit's base components join the set, as drawn in their own boxes (5136584)
* **ui:** the input field takes the host's keyboard, autofill, capitals, autocorrection and return key, and tells the host when it gets the focus (a6e4e2c)
* **ui:** the instant search field can take the focus as it appears (autoFocus) (7d52d6e)
* **ui:** the kit's tokens follow the updated design — the semantic heavy and subtle steps, success, the neutral ramps, the brand steps, the survey ground, the disabled opacity and the Medium weight; a light text field is white and a dark Neutral Subtle is #333333 (457da1c)
* **ui:** the reviews of the account: PersonalizationReviewsScreen — what the customer has left, by pages, with the row of the products that wait for a review; PersonalizationNewReviewScreen — the form of a review with a draft per product, Previous and Next, photos when the host can add them; a user review can show its state (5a65d6a)
* **ui:** the text input field can take many lines (ccf2558)
* **ui:** the title of a category takes an arrow to its subcategories; the category screen hands it to the host (52fd142)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)
* **v3:** size carousel images, fit story media and show promo results (06baddf)


### Performance Improvements

* **sdk:** a v3 stories feed reuses the did it was loaded with instead of queueing for it again, and reads the saved poll answers and the mute choice at once (625e88c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 5.1.4 (2026-12-25)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **events:** each SdkEvents subscription is its own, so unsubscribing one leaves another with the same callback (dfc27a8)
* **games:** a game that replaces a game is drawn as a new page in the same modal — on iOS the new modal did not come up while the old one was leaving (6bddc71)
* **games:** cancel pending opens on close and host removal (c0f9fa9)
* **games:** revalidate replacement after close callbacks (53615fb)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **popups:** "Copy" of a banner of a group shows its toast — the layer of <SdkPopupOverlay> keeps a toast at its root for the banners on the app's screen, which have no root over the screen of their own (0197a41)
* **popups:** a banner group of the priority rotation draws each banner as its own view, so the banner that takes the place of another one sends its show and counts its frequency, and the form of the previous one does not move over to it (ae59150)
* **popups:** a banner of a group stops checking whether it is on the screen once it is seen — the check ran every second for as long as the group stayed (2678a34)
* **popups:** a carousel of banners keeps its page when its width changes (a rotation) — the scroll offset follows the new width (7958bf3)
* **popups:** a popup of a trigger whose promo code and images came after the app left its screen, went to the background, dropped it from the list or switched the popups or their automatic presentation off is not shown, sends no show and spends no frequency; a popup of every screen is checked for the screen opened meanwhile (eb8da45)
* **popups:** a popup or a banner closed before it was shown — a countdown that ended on a page of a carousel nobody looked at, or at once — sends no close, as it sent no show (4b7a7ed)
* **popups:** a popup the new list sends unchanged stays the same object, and a banner group keeps the banner whose key and design are the same, so a list refresh no longer prepares the group's banners anew — the wheel keeps its prize and promo code, the form-first wheel remembers the sent form and sends no second prize (9a1939a)
* **popups:** the layer draws the record of the engine itself, not a copy — a popup drawn anew (a toast moving into a modal) keeps the wheel's prize and its promo_code set after the show (6ec36a1)
* **popups:** the popups and banners of one promo code list prepared at once wait for one promo_codes/fetch instead of sending one each (17e58a1)
* **popups:** while a game of the SDK holds the screen — it opens, is open or its modal is still leaving — the popups v3 of triggers and the manual ones wait without show and come up after it if they still fit (the same screen, the foreground, the list, frequency and limits), and the old in-app popups wait too; the game of a popup's button comes up at once in the popup's modal, the popup closes with close only once the game is on the screen and follows its fallback link if the game does not come up, its empty modal stays under the game until the game is gone, so iOS no longer loses a modal over the game's one and keeps the slot taken; an opening gives up after 15 s without the SDK's did (3f65328)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** a back swipe on the first v3 story closes the viewer as the web SDK does, and so does one over stories with nothing to show, which are marked viewed; a valid background opacity of a v3 text block replaces the alpha of an #RRGGBBAA or rgba() colour, which keeps its own alpha without one; a link to a story with nothing to show passes it on (08ee2f1)
* **sdk:** a call made right after deleteUserCredentials waits until the wipe is over on both platforms — Android starts its wipe after the native call returns, so a tracking event accepted meanwhile was wiped with the forgotten customer, where iOS's tracking line keeps it for the next one; JavaScript now hands the calls made after the wipe to the native module once it settled, and a failed wipe holds back nothing (f32c632)
* **sdk:** a forward swipe on the last v3 story marks it viewed and closes the viewer, and a vertical swipe longer than 100 up or down closes a v3 viewer, as the web SDK does; the legacy feed keeps its edges and its swipe down (4159eeb)
* **sdk:** a horizontal swipe in a v3 stories viewer counts only by its length past 100, as the web SDK's swipeLength, so a short fast flick neither changes the story nor closes the viewer at the first or last one; the legacy feed keeps 60 and the fling (3d7cf6d)
* **sdk:** a native deleteUserCredentials that fails no longer leaves the shop's JavaScript calls waiting — the device id, the session and the queue's state taken before the wipe come back, unless the native SDK told another device id meanwhile, and the calls made while it ran go with the customer they had (90b82bc)
* **sdk:** a push's code and type are strings wherever the SDK reads them — PushPayloadParser.typeAndCode writes a number as one, as the iOS parser does, and reads an id sent as { id } — and the default tap handling reads the push's event as it came, an APNs object or an FCM JSON string, and takes a direct APNs push without a message id as its own push, by its src, instead of the first push kept (c7c4119)
* **sdk:** a registered shop's push is drawn at once — its delivered event goes as it comes and is not waited for before the notification, opened follows delivered, and the headless task waits for the two at most ten seconds, so a request that hangs neither delays the push nor holds the task (e6dc838)
* **sdk:** a server popup of the native SDK is shown as it comes, since Android 2.55.0 and iOS 3.41.0 hand it over once its delay passed, so it no longer waits its delay twice; a popup this JavaScript gets itself, without the native module, still waits it (3ce8f0f)
* **sdk:** a server popup the native module held reaches its own shop — JavaScript keeps one subscription for every shop's popups and hands each to the listeners of its shop, and a popup no listener of its shop hears yet, the native replay to the first shop's listener among them, waits up to a minute for that shop's instance instead of being dropped; a released shop's held popups go (ec7155d)
* **sdk:** a shop registered without an instance sends the push events JavaScript sends for it to its apiDomain — PersonaClick.register hands the shop's hosts to the requests at once, as its instance will, and leaves a live instance its own (c86f97d)
* **sdk:** a skipped v3 stories slide is passed forward with its segment filled and stepped over backward without a new view, a start on it moves to the next shown slide, a story with nothing to show is passed and marked viewed while it stays in the bar, the viewer that has nothing to show closes without an empty screen, and back on the first slide of the first v3 story closes the viewer as the web SDK does; the legacy feed keeps its restart (b0a990a)
* **sdk:** a stories poll counts as answered exactly as hasAnswer of the web SDK — any non-empty option_ids, a non-empty text string or a rate that is a number — a saved answer that cannot be read is removed as an expired one is, and tests pin the order: a fresh feed's answer, then one sent in this process, then the saved record (645047c)
* **sdk:** a v3 product slide shows only its own buttons, without the kit's product button, and a v3 slide whose type is neither image nor video and that has no product is skipped without a view, as the web SDK does; the legacy feed keeps both (ce42e78)
* **sdk:** a v3 stories text block whose background opacity is the number 0 or false paints its colour opaque, as calculateOpacity of the web SDK takes any falsy opacity for none; only the strings 0 and 0% make it transparent (d50dabc)
* **sdk:** a vertical swipe closes a v3 stories viewer only by its length, past 100 up or down, as the web SDK does; a short fast flick no longer closes it, and the legacy feed keeps its rule (cdd3ca7)
* **sdk:** every promise of the Android module settles whatever its native call throws — the body of each method with a promise rejects with invalidArgument on any exception, as iOS does for an unexpected error, and a result the maps cannot hand over rejects with decoding — so the shop's start and the calls that wait for it can no longer hang (2d094c3)
* **sdk:** flush and deleteUserCredentials keep the order of the tracking calls around them — on iOS both run on the shop's tracking line, as Android's queue orders them, so a flush sends the events sent before it and a wipe takes them while the events sent after it wait for the next customer, and JavaScript hands both to the native module one step after the start, as a namespace's call, so a call made after them no longer overtakes them (8351d64)
* **sdk:** flush resolves with nothing on both platforms: Android's module answered null (cf349fb)
* **sdk:** getProbabilityToPurchase asks API v3 on the account host and reads the prediction from payload: the old path answers 503 (c1350f4)
* **sdk:** on Android the popups held while JavaScript could not hear them go to it in the order they came (703c772)
* **sdk:** on iOS a shop's tracking events reach its queue in the order JavaScript sent them: each waits on the shop's line for the one before it to be accepted or refused instead of starting in a task of its own, the banners, popupShown, the raw queue event and setSource with them; a refused event holds back none, and releaseShop drops the shop's line (4173090)
* **sdk:** paging a v3 stories viewer keeps 60 or a fast flick, as the platforms' pagers do; only the closing swipes — back on the first story and forward on the last — need a length past 100, as the web SDK (8147c35)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** popups v3 start on the native SDK: the engine the host turned on before the init hears that the native instance is ready, once per device id, and takes the next customer's list after deleteUserCredentials; the native SDKs do not pass popups_v3 of /init, so it starts with ignoreInitFlag only, and the log says so (542bf7b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **sdk:** recommend, search and tracking send the device's A/B segment, as Android, iOS and the JS SDK do; a recommender block under an A/B test no longer answers an error (f6c1954)
* **sdk:** review() without a channel sends the channel of the app's platform — android_app on Android, ios_app on iOS — where 4.x read the stream and sent ios_app for any stream but android, the default react-native too (ee8700f)
* **sdk:** Segment.type is a string on both platforms, empty when the server gives a segment none, as Android 2.55.0 and iOS 3.41.0 have it, and the module's maps take the native models whose agent message id may be null and whose agent product reason is never null (7cd7d3e)
* **sdk:** stories.get hands over a slide's and a text block's style the block does not set as "", as the contract and both native SDKs have it, in place of null (d659a31)
* **sdk:** text blocks of a stories slide start under the measured top of its body, so they no longer sit under the header row of a v3 slide (dc6e89a)
* **sdk:** the account's host by default is built from the API's address — the API's host with app. for api. — in place of the literal app.personaclick.ru, for the purchase prediction and for popups v3 alike, so the mirror's build, whose rules rewrite the API's address whole but would turn the literal into a host that does not exist, gets its own account host; the tests that pin the default host build it the same way (a51c7b6)
* **sdk:** the background opacity of a v3 stories text block is read as calculateOpacity of the web SDK — a number is a percent with or without %, so 0.5 is half a percent — and a colour with no opacity, or one out of 0–100, is painted opaque; the legacy feed keeps its fractions (a5f7b3a)
* **sdk:** the built-in texts of a stories poll are the web SDK's three English constants — Answer again, the send error and Send — replaced by the host's texts, the element's labels and, on a submit button, submit_label; the device and iOS preferred languages are no longer read for them (a8cac46)
* **sdk:** the built-in texts of a stories poll follow the language the user chose on an iOS device, not the app locale Intl reports, so an app without a Russian localization shows them in Russian on a Russian system; Android keeps the device locale (3eaf804)
* **sdk:** the colour of a v3 stories slide and the fills of a poll card are read by one parser — #RGB, #RRGGBB, #RRGGBBAA, rgb() and rgba() — and a slide painted by its background_color takes the kit scheme whose text contrasts more with it by WCAG, a translucent colour laid over the black of the viewer (d9c8740)
* **sdk:** the deprecated trackEvent sends what 4.0.26 sent — built as 4.x built it and handed to the native queue's raw push/custom entry, so a value or time with a fraction or past 32 bits is no longer refused — and tracking.custom takes time and value as whole 32-bit numbers on Android, iOS and without the native module alike, the range Android's native custom holds (3c663bb)
* **sdk:** the deprecated trackSource stores what 4.x stored — with the native module a source it takes goes there with the code as a string and replaces one kept 4.x's way, and a source the native SDKs do not take yet, slider, agent_search, an unknown type or an empty code, is stored in 4.x's keys instead of being dropped and moves to the native SDK at a later start once it takes it, within its 48 hours; what stays different is in Migrating to 5.0 (f876a21)
* **sdk:** the earlier data methods behave as in 4.0.26 with the native module too — they send their own requests from JavaScript with the parameters they are given and resolve with the server's answer and its errors as before, only the device id, the session and the A/B group are the native SDK's — pinned by a parity test against 4.0.26's requests and results; apiDomain and appDomain reach the JavaScript requests too (c670894)
* **sdk:** the header of a stories slide is drawn over the poll cards, its progress, close and share stay tappable when a card goes under them and its empty parts let taps through; a card keeps 16 from the sides and its bottom 16 above the sound button and products row when they show, else above the safe area (87767ca)
* **sdk:** the header row of a v3 stories slide takes the kit's SM Emphasized title and XS subtitle beside its 40 icon with a gap of 12, the same on all platforms (bcf32cc)
* **sdk:** the iOS module compiles on the old architecture without the codegen spec — PersonaClickNative.mm takes the spec, its conformance and getTurboModule only where the new architecture is on or the spec was generated, and is a plain event emitter otherwise, so the SDK runs in JavaScript there as the README says (cdce601)
* **sdk:** the popups of the native SDK's answers are shown by JavaScript as 4.0 showed its own — the native SDK draws none and hands each one over as the server sent it, so <SdkPopupOverlay> shows it, or the app's popupPresentationDelegate gets it, and it is reported shown through the native tracking; one that comes while JavaScript cannot hear it waits a minute for it (c8dd65a)
* **sdk:** the prediction's client_id is typed as the number API v3 sends (e7a6bfd)
* **sdk:** the push token 4.x kept in AsyncStorage goes to the native SDK on its start, unless the native SDK has it already — the app's push registration finds the kept token and sends nothing, so without this the native SDK never knew the shop's token, neither for getPushToken nor for its weekly resend (f122b69)
* **sdk:** the same answer gives the same models on Android and iOS — profile.get has an empty map for no custom properties, the server's [] too, profile.getOrders and its lines' products have null where a released model kept "" or 0 for none and taxFree false, a history message's campaignId is null for none and its statistics false, iOS reads an order product's discount as Android does and keeps its sales rate's shortest form — and the deprecated trackPurchase sends an attribution the two native purchases take differently, web_push_digest among them, as 4.0.26 sent it, through the native queue on both (e593b56)
* **sdk:** the SDK's Notifee background handler no longer replaces the app's — Notifee keeps one, so the SDK wraps notifee.onBackgroundEvent as it is imported and a handler the app sets afterwards runs beside the SDK's: both hear every event, the event's result is the app's, and the SDK's handling of its own notifications still runs when the app's fails (ddbbb91)
* **sdk:** the sound button of a v3 stories video shows once the video loads and has an audio track or the player cannot tell — an empty track list on iOS, built from the audio selection group, is not taken as silence — and is hidden only when Android confirms none; volume up unmutes only the open viewer, the button's choice alone is kept per shop, and v3 keeps its sound apart from the legacy viewers also without a shop (78e08f7)
* **sdk:** the typings of the v3 stories viewer carry its v3, positions, onSlideRestart, onStoryLeave and onHeaderPress props and the header element, and the gate test checks that each v3 prop of the viewer is typed and dropped by the kit (2f888d1)
* **sdk:** track() keeps its place among the tracking calls made around it — every call of the native module takes its turn when the app makes it and is handed over once the calls before it were, so a track whose fields are still being built holds the tracking.*, setSource and namespace calls made after it instead of being overtaken by them, and a call that fails holds back none (1ab9424)
* **sdk:** tracking in the story viewer no longer gets in the way of a tap: a product tap no longer throws a TypeError before its link opens, and a failed click or view no longer leaves an unhandled rejection (5ac1291)
* **stories:** a font of the project that the app registers later is found on the next showing (38337a5)
* **stories:** a widget's answer that comes after the visitor left its slide makes no goto_slide_id transition from the slide on the screen — the answer keeps the slide of the render it was given in (53e84fd)
* **stories:** posterWatch and setStoryState are declared before the render reads them — the media timeout of a slide under the poster watch and the dependencies of the stories' handle read them in their temporal dead zone (undefined once the build turns const into var) (c14f2a5)
* **stories:** the answers of the slide's widgets are kept on the device as the polls' and the web SDK's — 90 days under the shop, did, story and uniqid, read with the feed, written after an accepted answer and the previous one of a 409, the feed's answer winning and a saved one whose options are all gone dropped (5c83253)
* **stories:** the bar's cover videos pause while the bar itself is out of the window (27de49c)
* **stories:** the previous answer of a widget that a 409 returns brings its widget_score to the campaign as a new answer does, as in the web SDK, without widget_answer (2ef06a9)
* **stories:** the saved folder that comes after the visitor opened a story, or tapped the folder again, does not replace what is open (a8646aa)
* **ui:** a digit of the code typed where the caret was moved to goes after the typed ones, and an erase anywhere takes the last digit, so a caret dragged to the start can no longer put a digit before the others; the field keeps the caret at the end as before, a whole code pasted or filled in still replaces what was typed (ea693e5)
* **ui:** a failed read of the stored favorites no longer writes an empty list over them: the session keeps its changes in memory with a line in the log until deleteUserCredentials wipes the key; stored data that is not JSON is still replaced (480d091)
* **ui:** a group's feed shown again without a message of page 1: an older page on its way is dropped and asked for again when only page 1 was loaded too, it was made before the pages of the host shifted (613f958)
* **ui:** a group's feed shown again without a message of page 1: the deleted one has shifted the pages of the host, so the last loaded page is asked for again and nothing on their seam is lost; an older page on its way at that time is dropped and asked for anew (77a4791)
* **ui:** a group's feed: when the visible message is deleted, it leaves the list before the new come, so the nearest one left keeps its place; the docs say that a date is the host's text and is put right on the next showing after midnight; tests of the pages after the replaced feed and of the server's skipped pages from page 1 again (1eec2f5)
* **ui:** a hidden keyboard ends the typing of a number field (69d1741)
* **ui:** a kit product with a ready string price or imageUrl keeps its price and picture in the favorites even with a field the API also has (currency, picture, uniqid); only a numeric price or API fields without the kit's go through the API mapper (3d14d47)
* **ui:** a late answer no longer acts on a screen the host has covered: Create an account is off while the code goes, the code field takes the focus and the keyboard only on the screen on display (an answer that comes while it is hidden changes the step, the focus waits for the next showing), and the resend countdown ticks only there, counted from the clock when shown again; the kit's link takes disabled (48c4cf7)
* **ui:** a long label of the checkbox wraps in the width of its row with the box at its first line, instead of running past the edge (8fee46d)
* **ui:** a new value the host gives a row of its own on the subscriptions screen replaces the value saved there for good, so the host's later return to the former value shows instead of the saved one (159f380)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** a tap on the input field's end icon, as the rosette of a verified phone or e-mail in Personal info, focuses its field as a tap on the field does; nothing while the field is off; the icon is still an image for the screen reader (f67dfae)
* **ui:** a throwing validatePhone or formatPhone of the host is logged by its kind only, in the login, the registration and Personal info, never by its text, which may hold the phone (ea7a30b)
* **ui:** a totals row's value takes at most half of the row and wraps to the right, the label keeps the rest and at least a quarter, so a long value or a large font no longer squeezes the label out or runs past the edge (aae3c2b)
* **ui:** after ok the code step stops as well as locks: the countdown stands at the number the answer found, the code field gives up the focus and the keyboard and takes neither when the screen is shown again, also after a wrong code had left the focus waiting; the resend and the check share one busy state, so a resend's answer can come neither during a check nor after ok, now tested on both cases of the iOS review (bce2e6b)
* **ui:** an answer of the save that comes after new data of the host is read: the toast and onSaved as for any answer, and the host's data stay on the screen as the baseline with its marks; a host that writes the saved values itself and gives them as a new profile before it answers no longer loses Changes saved (1459273)
* **ui:** an order card keys its product previews by their place and id, so two lines of one product in an order are two previews with no duplicate keys (92a8029)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** balance of the account screen's loyalty card is required in the typings and the JSDoc, as on the other platforms; an empty string still leaves the card's header without it, and nothing changes at run time (b738544)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** dots are bars by default, the carousel block has paddings of 16 and its cards scroll to its edges (ee9616f)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** login and registration as on the other platforms: an empty cell of the code field shows "_" in Text/Hint; check-rosette in Brand on the code step and on success; the resend row of 28 with a Brand link instead of a ghost button; the code step 16 under the title; the screens give the host goBack() for the swipe of its navigator (code → phone or form, success → Continue) (28fbf4f)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** messages of a group shown again: page 1 is the truth of its stretch — an unknown message takes its place, a deleted one goes, the older pages stay; a known message with another date (midnight has passed) replaces the feed, so no old "Today" stands over "Yesterday"; the list always holds the visible row and goes to the new within 16 of the bottom, so iOS does not jump by a row it remembered; the date is a part of its message's row; the feed ends after five pages of repeats; "Mark all as read" done after the customer left and came back loads the groups again (8b40365)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** Next of the registration's form goes Name → Phone → E-mail with the keyboard up instead of closing it, Done on the e-mail closes it; the kit's input field gives its focus() and blur() through a ref and passes the host's submitBehavior, none by default as before (00ba271)
* **ui:** on Android a long press on the empty code field offers Paste again: the caret and the selection handles are transparent instead of hidden, as a hidden caret turns off the EditText's insertion controller and with it the Paste menu; iOS still hides the caret, the digits still go to the end (06b062d)
* **ui:** on Android drawn edge to edge, where the keyboard no longer shrinks the window (targetSdk 35+), the personal info keeps room under the keyboard at its bottom while it is open: the part of the screen under it, from the keyboard's top on the screen and the screen's place below the status bar; Save stands above the keyboard, the scroll gets lower and keeps the focused field, its error and Confirm e-mail in view; none once the keyboard goes, none where the window shrank itself, none on iOS, where the scroll's automatic insets do it (2fdcd64)
* **ui:** on Android drawn edge to edge, where the keyboard no longer shrinks the window, the login and the registration keep room under the keyboard at their bottom while it is open, as the personal info: the registration's Sign up and the code step's Confirm can be scrolled to with the keyboard up, the focused field and its error stay in view; none once the keyboard goes, none where the window shrank itself, none on iOS (0c452d3)
* **ui:** one sign-in and one registration per screen: after ok the code step is locked for good (the field, Confirm and the resend off, no second check), onSignedIn and Continue's onRegistered come once, and back after them does nothing and is not the host's, so a press while the host leaves the screen neither checks the code again nor goes back twice; the UI Kit puts a new screen in place of one done (1be69fe)
* **ui:** only a kit button's label next to an icon stays on one line with an ellipsis; a label without an icon wraps onto the next lines as before, so long story and popup button texts from the admin panel are not cut (d37e7a6)
* **ui:** order totals with only the total draw one divider above it, not two in a row; a divider stands only between parts that are there (e67a83a)
* **ui:** Personal info: a changed phoneVerified or emailVerified is no new data of the host, it changes its own check only; the fields, the customer's edits, the errors and the baseline stay, so confirming the e-mail keeps an unsaved last name; a mark the host changes while the save goes wins over what ok would set, the saved form still becomes the baseline; only a new profile replaces the fields; the docs say so (db5a9f3)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** Retry of an error of the orders, the subscriptions and the catalog stands in the middle under the text, not at the start of the column, where the kit's button keeps (061e5fc)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** TalkBack reads the digits of the code once: on Android the code field's text input has no accessibilityValue, which RN adds to the label's content description while the field's own text is the same digits; iOS keeps it, set on the text field itself (d75279c)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** the account's avatar takes its initials from the words of the name that have letters: a customer signed in by phone, whose name is the phone, gets an empty avatar, not "+(" (b4fc916)
* **ui:** the active list segment of the title's switch is the plain list icon (83c89fc)
* **ui:** the border of an order card takes its place, the paddings count from it (43b42c6)
* **ui:** the catalog spaces its parts by 16 and shows nothing found as the state with the magnifier (a5206ca)
* **ui:** the category title follows Figma: angle back, a title of 20/32, the view switch in the results row, hint crosses on the tags (9a77826)
* **ui:** the check-rosette 80 on the code step of the login and the registration and on the registration's success is Semantic/Success, the token of the personal info's verified mark, no longer Brand/Primary; the icon's shape, the buttons and the links stay as they were (6f59fc1)
* **ui:** the checkbox stands in the middle of its label's first line at any font scale: the line of 20 grows with the system's font and the box of 20 does not, so the box goes down by half the difference (3 at 1.3), and a smaller line goes down instead; a one-line label stands as it did before the label wrapped (9fcf621)
* **ui:** the chevron of the accordion is Text/Hint, its row is a button with a touch area of 44 (18d1d61)
* **ui:** the corner of a review photo that removes it is 28 and leaves the middle to the photo; the bin stands in the outer corner of its plate (c7c793f)
* **ui:** the cross of a primary tag is Text/Light Hint, the cross of every tag has a touch area of 44 (f1ae68a)
* **ui:** the cross of the filters title is Text/Hint (4c16ea7)
* **ui:** the cross of the in-app popup is Text/Secondary and has a label (5996263)
* **ui:** the dropdown stays off the system bars, a disabled toggle fades as one layer on Android, a long cart count grows away from the cart icon (3931d97)
* **ui:** the favorites card button says "Add to cart" by default and is drawn only with onProductAction; a null text takes it off, a text without a handler no longer draws a dead button (273fb47)
* **ui:** the feed of a message group: the date is over its messages again, not under: a row is one element, as the cell of an inverted list stacks its children from the bottom up (1783585)
* **ui:** the form of a review scrolls inside a scroll of the host on Android too (bc2c643)
* **ui:** the grid and the list of the products block have the paddings of 16 of the carousel (2713fe3)
* **ui:** the grid and the list of the products block keep their side paddings inside a list of the host (47e0575)
* **ui:** the header of the loyalty card keeps 20 between the logo and the balance (64ac04a)
* **ui:** the inactive bars of the dots are Semantic/Neutral Subtle (5dbc26d)
* **ui:** the input field's end icon is no stop of its own for a hardware keyboard and is off with its field, so the screen reader offers no action on an off field (d505d06)
* **ui:** the labels of the loyalty card are Regular, as in Wallet/Label (54f63f7)
* **ui:** the last card of an odd products grid keeps its column, an empty cell stands beside it instead of the card stretching across the row (9b51c4a)
* **ui:** the modal and alert bars have top corners of 24 and the alert's icons fade to 65 %; the drawer's back icon is Text/Secondary and its cross Text/Hint, as is the page title's cross (1e92b51)
* **ui:** the modal bar takes the dark palette in both schemes, and so does the kit inside it (6bd51e6)
* **ui:** the new review: Send review waits for the photos being picked; the menu and the photo viewer close with the screen, the product and the send, and do not open by themselves; another instance is the form anew. The reviews screen can be loaded again by its ref (28cc3c4)
* **ui:** the orders screen without a loader shows the Loader, not "no orders"; a loader given later makes the first load with the Loader and, when it fails, the error with Retry — only a list the host's loader answered stays through a reload and hides a reload's failure (3294213)
* **ui:** the orders screens as on the other platforms — the totals component is PersonalizationOrderTotalsView (PersonalizationOrderTotals is the data) with a value tone per row (success / warning / danger from the kit's Semantic, neutral by default), an emphasized title and the note in Text/Hint; the quantity badge comes from `quantityText` (was formatQuantity); an empty tab is a short hint text in the middle; the order screen's delivery is Text/Hint; a loader given to a shown screen that has not loaded with one loads at once; a kit button's label stays on one line and ends with an ellipsis when the button is narrowed, so three buttons fit the order screen's panel (c20f6c5)
* **ui:** the personal info after the review: a phone the customer did not change goes to save, onSaved and validatePhone as the host gave it, not as formatPhone shows it, and the raw one typed by hand is no change either; new data of the host are its raw values, so a formatPhone that comes later or shows otherwise re-formats an untouched phone only and keeps the edits; while a save goes the fields take no text, also one the keyboard commits after the tap, and the names have no autocorrection; onSaved, onError and the texts are the host's at the answer; Save with errors focuses the first field with one; a throwing onConfirmEmail does not break the screen, and the host's error text is shown but only its kind is logged; with the keyboard up, an error under the focused field and Confirm e-mail that comes while typing are scrolled above the pinned panel, as the content grows; the docs say that the same phone typed in another format stays as typed (32637ec)
* **ui:** the picture of a search suggestion is rounded by 12 (fc3c595)
* **ui:** the product card follows the master component: rounded image, the discount at the bottom left, the old price of 14/20 (8058c6f)
* **ui:** the product image is rounded by 12 on its own, as Image/Product photo (6394138)
* **ui:** the results and category screens have no padding above the title (c89c159)
* **ui:** the room under the keyboard is measured again on the screen root's layout while the keyboard is up and when the window changes, so a host that lifts the screen itself (KeyboardAvoidingView, its own inset) gets no hole and a rotation keeps no stale room; the place comes from measure against the keyboard's top on the screen, with no status bar's height, right with the bar hidden and in landscape; never more than the keyboard's height; a root that grows with its own padding is not measured again; a screen opened with the keyboard up takes Keyboard.metrics(), for the room and for the focused field; the docs say a keyboard changing its height without closing is not followed (65972fb)
* **ui:** the search results title has a padding of 8 at the bottom, the category one none (fe4c557)
* **ui:** the section title is 20/32 as in Title/Section (ad759f6)
* **ui:** the status bar of the photo viewer is light on Android too (33882b6)
* **ui:** the subscriptions screen asks check() only on its first showing and on a showing after a failed load, so unsaved changes outlive a screen on top (screenOpened still on each showing); a device the server does not know (check() rejects with the SDK's http 400, "Client not found") is all switches off with a working Save instead of the error; the Saved and save-error toasts show at the top, clear of Save and the warning (3bc06f7)
* **ui:** the subscriptions screen remembers the device id its check() was loaded for and, on a showing for another one or for none (deleteUserCredentials), asks check() again and drops the unsaved changes, so a screen kept in a stack or a tab no longer shows the former customer's switches (cbf0690)
* **ui:** the tail of a message mirrors from right to left (da7b0a2)
* **ui:** the text of the empty state is 18/28 (fe2eba0)
* **ui:** the toast's text has a line of 22, higher than the font, and the pill 14 above and below instead of 16: one line stays 50 high, as 16 + 18 + 16 of the mock-up, and Android no longer cuts the tails of g, p, y on the last line, of a toast of one line and of two, nor the ring of Å at the top (c512e72)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a native module brings a shop up on the native Android and iOS SDKs' new core and tells JavaScript its state, device id and session; nothing in the SDK's JavaScript uses it yet (8c8c082)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** a shop whose app names no stream runs as react-native on both platforms, as the contract has it — the native SDK starts it so, and the requests JavaScript still sends for it carry it, a registered shop and its push sent from JavaScript too; an app's own stream is kept, and without the native module the SDK sends what 4.x sent (8b03e27)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** on Android a tracking call settles once the native queue took the event, as on iOS: the module tracks through the bridges' tracking.queued of the Android SDK, pinned to its commit until v2.54.0, so an event the server refuses later no longer rejects it, and a tracking promise resolves with nothing on both platforms (cfebe5e)
* **sdk:** on iOS the notification history carries what it carries on Android — the module hands the answer's status and each message's channel, campaignId and statistics as Android's does, on the iOS SDK pinned to its revision until 3.41.0 — and the types say a message's fields are on both platforms and its statistics are booleans (5ba04f4)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** slider and agentSearch reach the native SDKs as their bridge-only raw sources — NamespaceArgs.sourceOf builds them with TrackingSource.fromWire on Android and TrackingSource(rawType:code:) on iOS, so an event's source, setSource and a purchase's recommendedBy go with slider and agent_search instead of being refused; the deprecated trackSource hands them to the native SDK and a start moves a stored one there, track sends them through the native tracking methods and trackPurchase through the native purchase (3679a3f)
* **sdk:** stories from the v3 feed behave as the web SDK's, drawn with the kit — media is decided by type, background_color paints a slide without media too with the kit scheme following it, text blocks default to the kit body size and read text_bold and text_italic, the header element shows its icon, title and subtitle and a tap sends click and opens its link, a button without a link only sends click, a story opens at the feed's start_position or where it was left in the session and its ring follows the feed's viewed and leaving it forward, view goes again on a restart of the first slide, the mute choice is kept on the device per shop and the button shows only for a video with sound, the share link is the slide's or the campaign's as is, and copying a promo code sends no click; the legacy feed keeps the kit's rules (c52edbe)
* **sdk:** stories v3 polls work as the web SDK's — an answer is kept on the device for 90 days under the shop, did, poll type, code, story and slide, read with the feed, written back to the feed element and to the device after a send, the feed's answer winning over it; a scale whose band asks a question asks it after the rate with a 5000-character comment sent as a second review of the same rate, then shows the band's success; answers and reviews carry source_type stories with the story and slide ids as strings instead of story_id and slide_id; the card shows what the web card shows in the kit's look, the scale coloured with the kit's Danger and Warning, placed at y_offset and lifted 16 above the slide's bottom; built-in texts follow the device language (f927be9)
* **sdk:** stories v3 requests carry the identity of the web SDK — the feed, the story by link and the events send shop_id, did, sid of the native session, segment as the device's A/B group (empty when unknown), stream (react-native when the shop names none) and testmode=true while the test mode of popups v3 is on; poll answers and reviews send the same without segment, and an event's story_id is a number when numeric and its slide_id a string (9fce785)
* **sdk:** the instance has flush, release and deleteUserCredentials of the contract: release stops it for good and every later call rejects with notInitialized, deleteUserCredentials forgets the customer in the native SDK and in what JavaScript still keeps — its device id and session, the stored identity, the source, the push token's date, the recent searches — and the push token goes to the next device id; without the native module JavaScript does the same itself (d530f2c)
* **sdk:** the namespaces are typed for apps — sdk.products, sdk.search and the rest with the contract's models, the earlier methods marked deprecated with their replacements — and notifications.setPushToken reports the provider the token was registered with (b0f1077)
* **sdk:** the namespaces' models are the contract's — a field the contract always fills is typed without null in stories, sliders, loyalty, reviews, the search agent and the product counters, clientId of the purchase prediction is a string, an order's sums are strings and its line's product an OrderProduct whose fields may be null, Query, ColorFilter, SizeFilter and ProductCounterTriggers are named, loyalty's currentTime is HH:MM, and on both platforms stories.get gives null for the style a block does not set and the search agent an empty reason for a product without one (bdf1ff4)
* **sdk:** the native module calls every namespace of the native SDKs (Android 2.53.0, iOS 3.40.0) through typed methods and hands their models to JavaScript as maps with the contract's field names; nothing in the SDK's JavaScript uses them yet (ef80133)
* **sdk:** the native module flushes, releases and forgets a shop's customer on the native SDKs — flush, releaseShop and deleteUserCredentials take the shop and settle as the native methods do, and a released shop is no longer told to JavaScript; nothing in the SDK's JavaScript uses them yet (8fa9e55)
* **sdk:** the native module starts a shop through the native SDKs' bridge entry (Android 2.52.0, iOS 3.39.0) and hands over the A/B group JavaScript kept; the stored group follows the native one (6353277)
* **sdk:** the package is 5.0.0-0, so the merge's patch bump publishes 5.0.0 (401f444)
* **sdk:** the package is 5.1.0-0, so the merge's patch bump publishes 5.1.0 (81c0ef2)
* **sdk:** the pushes match the contract — PushEvent is also the type of an event, delivered, opened, clicked or closed, PersonaClick.handlePush resolves with the shop the push went to or null and tracks nothing for a push without id and type, notifications.setPushToken takes hms on Android and refuses apns there as hms on iOS, and notifications.getHistory resolves with NotificationHistory, the server's status and the messages, an empty text of a message null on both platforms (bb55427)
* **sdk:** the rest of the contract closes in the bridge — notifications.setCallbacks and PersonaClick.setPushCallbacks hear each push the SDK handles as PushPayload once its event was accepted, once per event of a message, and onToken the tokens its own registration gets; getPushToken also knows the token the native SDK kept from an earlier start, read with the shop's snapshot; PersonaClick.setLogHandler hands the app the native SDKs' log messages as SdkLogMessage through the module's PersonaClickLog event; sendAdvertisingId reaches the native config; slider and agentSearch go to the module, which refuses them in NamespaceArgs.sourceOf until the native SDKs have them; an agent message without an id keeps a null one and a loyalty level without a code is none; Product, ProductCategory and ProductsListResponse are the contract's and 4.x's take the Legacy names; popupPresentationDelegate and the deprecated initPush are declared; the console log of requests comes only with debug and never carries the request's data, the push token or the /init answer (b4fa4a3)
* **sdk:** the root is the contract's — PersonaClick.instance and PersonaClick.register beside the released getInstance and registerShops, a lookup the app gets wrong throws a PersonaClickError of type unknownShop or ambiguousShop that the released UnknownShopIdError and AmbiguousShopError extend, initialize of a live shop returns it and keeps its configuration, the instance has shopId, deviceId and sessionId null while there is none, state and onStateChange, and PersonaClickConfig takes logLevel with debug as its deprecated form, deviceId, sendAdvertisingId, enableAutoPopupPresentation, needReInitialization and storageKey for the native SDK (777c2ea)
* **sdk:** tracking.purchase takes the contract's PurchaseTrackingRequest — the order and its PurchaseItem lines without quantity, the attribution as the call's source — and hands the native SDK, or the request sent from JavaScript, only the contract's fields with a warning about the others, while the deprecated trackPurchase takes 4.x's request as LegacyPurchaseTrackingRequest and sends it whole as before (8e0903e)
* **sdk:** TrackingSourceType has slider and agentSearch, as the contract has them — without the native module they are sent, with it an event or setSource with one is refused with invalidArgument before the module, since the native SDKs' TrackingSourceType has neither yet, and the earlier track with such a recommended_by goes through the native queue as it is (cd7011e)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **sdk:** with the native module a shop runs on the native SDK: its init, device id and session come from it, and tracking goes through its queue on disk — the contract's tracking namespace and the earlier track methods alike (bcb1e61)
* **sdk:** with the native module every namespace of the contract is sdk.<namespace>.<method> on the native SDK, tracking calls the native tracking methods instead of building its events, and the earlier methods delegate to the namespaces with the results they gave (a597a60)
* **sdk:** with the native module the push events and the token go to the native SDK — the events through the shop's queue once per message, with the A/B group and no session, the token by the week's rule with platform and push_provider as the platform has them — and a push of a shop not started in the process through its native push handling on Android; receiving stays in JavaScript and now installs its handlers before the permission and the token, tracks a dismissal as closed and a tap also when the app's callback takes it, keeps the push's own data in the notification it draws, reads src of a direct APNs push, and sets a background handler as the SDK is imported (08a1af6)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui): fillCode(code) of the login and the registration screens for a code the host got itself (SMS Retriever, User Consent:** on the code step it is input, the digits into the cells and a whole code checked at once; nothing on another step, while the code is checked or after ok, and the same code again is not checked again (454cc0b)
* **ui): the login and the registration take codeLength, the digits of the code (6 by default, as before:** as many cells in the code field, Confirm on and the check sent once all are typed, fillCode takes as many; not a number or less than 1 is 6, a fraction goes down (baa1067)
* **ui:** a product card takes a heart in the corner of its image, the lists, the recommender block and the results screens the ids of the favorite products; without onFavoriteChange nothing changes (b0dcadb)
* **ui:** an icon-only button is a square — LG 48, MD 40, SM 32 with the icon in the middle (f873729)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** deleteUserCredentials wipes the shop's favorites with their removal marks, as the kit's search history; an open favorites screen goes to its empty state and a block answer of the former customer is dropped (486ac26)
* **ui:** design system tokens and base components (525e59d)
* **ui:** dots as bars, the product gallery and the photo viewer use them (00b5921)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** favorites on the device — PersonalizationFavorites.of(sdk) sends wish / remove_wish and keeps removal marks, PersonalizationFavoritesScreen merges the optional favorites block and reports the screen code "favorites" (3a6e3c9)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** login and registration by an SMS code: the kit's code field PersonalizationCodeField, the screens PersonalizationLoginScreen and PersonalizationRegistrationScreen, the codes from the host's PersonalizationAuthSource with the answers PersonalizationAuthResult (04cd187)
* **ui:** messages screens: PersonalizationMessagesScreen — the groups of what the shop has sent, with the unread and "Mark all as read" — and PersonalizationMessageGroupScreen — a group's feed by date, opened at the newest, older pages over it; the data come from the host's loadGroups and loadMessages(page); PersonalizationMessage takes an optional onPress (e651136)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** PersonalizationAccountScreen — the account main screen of the kit: the host's profile (initials from the name, the pencil with onEdit) and loyalty card ("bonuses", "LEVEL", loyaltyCardProps for fine-tuning), the menu Orders, Favorites, Messages, Reviews, Subscriptions, Log out — an item only with its handler, badges above zero, no arrow on Log out, which only calls onLogout; the screen code "account" (4fb19b5)
* **ui:** PersonalizationCartBar — the total of the cart (cb838c9)
* **ui:** PersonalizationCartItem — a product of the cart; a number field hands over the typed value when the typing ends (213b935)
* **ui:** PersonalizationCategoryCard (421096b)
* **ui:** PersonalizationDrawer — a full-screen menu of categories (367a600)
* **ui:** PersonalizationDropdown — a single choice menu under its anchor (f07822e)
* **ui:** PersonalizationFieldLabel and PersonalizationFieldMessage; the input field takes a label, a message and the error look, the number and password types, and draws its icons as designed — the magnifier Text/Secondary, the cross and the arrow Text/Hint (99ffb29)
* **ui:** PersonalizationHeader, PersonalizationProgressBar, PersonalizationState and PersonalizationMenuItem; a button is a button to the screen reader and takes its label (1ac0410)
* **ui:** PersonalizationHeartBadge, PersonalizationRatingFull and PersonalizationReviewStars (b1bf5e6)
* **ui:** PersonalizationMessage — an incoming message (1206b9c)
* **ui:** PersonalizationMessageGroup (bda5251)
* **ui:** PersonalizationOrderCard (0892ff8)
* **ui:** PersonalizationOrderProduct (e2f8077)
* **ui:** PersonalizationOrdersScreen and PersonalizationOrderScreen — the account's orders from the host: the list loads them through loadOrders on each showing (the loaded list stays while it reloads and when a reload fails, onError), Current / Finished tabs by `finished` on a full-width button group (Finished when there are no current ones), the kit's order cards, State with "Place an order" when there are none; the order screen with its head, products, the new PersonalizationOrderTotals block and a pinned Repeat / Return / Cancel bar, each button only with its handler; screen codes "orders" and "order" (8edb38b)
* **ui:** PersonalizationPageTitle, PersonalizationSectionTitle, PersonalizationMessageDate, PersonalizationModalBar and PersonalizationAlertBar; the typings are checked to declare what the kit exports (a955e88)
* **ui:** PersonalizationProductGallery — the pictures of a product (7043b3e)
* **ui:** PersonalizationProductReview (34a6294)
* **ui:** PersonalizationProfileCard (e669858)
* **ui:** PersonalizationProfileEditScreen, the customer's personal info: the avatar of 80 with the initials of the first and the last name, First name (required), Last name, Phone (may be empty; a non-empty one is checked by validatePhone of the host), E-mail (optional, x@y.z) as fields MD with labels 16 apart, Confirm e-mail with onConfirmEmail of the host, and Save pinned in a panel of 80; no password, as the kit signs in by an SMS code. The data are the host's profile with phoneVerified and emailVerified, a filled check rosette in Semantic/Success at the end of a verified value while it is unchanged; Save is on with a change only, checks the fields, then save(form) of the host once, with the fields off: ok is the toast Changes saved and the new baseline, error the toast of its message or the kit's text; an answer after the screen is gone or after new data of the host is not read; new values of the host replace the fields. PersonalizationProfileSaveResult ok and error(message?); the popups code profile. The input field takes iconEnd, iconEndColor and iconEndLabel, an icon at the end of an input (322801a)
* **ui:** PersonalizationRadioGroup — a list of radios with a single choice, and its gallery entry (ec6a41e)
* **ui:** PersonalizationRatingBars (1ab0b80)
* **ui:** PersonalizationRatingSummary (fa66b61)
* **ui:** PersonalizationReviewedProduct (c573b9a)
* **ui:** PersonalizationReviewPhotos (7d7078d)
* **ui:** PersonalizationReviewPhotoViewer — the photos of a review full screen (da6396e)
* **ui:** PersonalizationStatus and PersonalizationAvatar (7cf85df)
* **ui:** PersonalizationSubscriptionsScreen — check() on each showing, toggles of the service, promo and other messages mapped to the API's flags, Save sends only the changed flags with the host's rows, Unsubscribe from all as an action, the kit's alert bar when the last service channel goes off, the screen code "subscriptions" (0505296)
* **ui:** PersonalizationToggle, PersonalizationRadio and PersonalizationRadioWithLabel (20f98cf)
* **ui:** PersonalizationUserReview (dc2a78a)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the action of the cart bar can be disabled (87446e8)
* **ui:** the avatar takes info, success, warning and danger grounds (580755e)
* **ui:** the badge takes primary, secondary, success and info, the button group text segments and the secondary view, the checkbox with a label the SM size; a disabled check mark is Text/Light Hint and the rating star Warning Subtle or Neutral Subtle (0fdac17)
* **ui:** the check-shield icon of the popup's icon view, shown in the gallery (07cc757)
* **ui:** the dots can stand on dark (9aba3f1)
* **ui:** the favorites' empty state shows the kit's outline heart, as in the mock-up, and the screen's title scrolls with the grid, as on the category and search screens (07b05ef)
* **ui:** the heart badge takes the LG size of 32 (3651ac2)
* **ui:** the icon view of the in-app popup draws check-shield when the host gives no icon (4ae842b)
* **ui:** the icons of the kit's base components join the set, as drawn in their own boxes (5136584)
* **ui:** the input field takes the host's keyboard, autofill, capitals, autocorrection and return key, and tells the host when it gets the focus (a6e4e2c)
* **ui:** the instant search field can take the focus as it appears (autoFocus) (7d52d6e)
* **ui:** the kit's tokens follow the updated design — the semantic heavy and subtle steps, success, the neutral ramps, the brand steps, the survey ground, the disabled opacity and the Medium weight; a light text field is white and a dark Neutral Subtle is #333333 (457da1c)
* **ui:** the reviews of the account: PersonalizationReviewsScreen — what the customer has left, by pages, with the row of the products that wait for a review; PersonalizationNewReviewScreen — the form of a review with a draft per product, Previous and Next, photos when the host can add them; a user review can show its state (5a65d6a)
* **ui:** the text input field can take many lines (ccf2558)
* **ui:** the title of a category takes an arrow to its subcategories; the category screen hands it to the host (52fd142)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### Performance Improvements

* **sdk:** a v3 stories feed reuses the did it was loaded with instead of queueing for it again, and reads the saved poll answers and the mute choice at once (625e88c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 5.1.3 (2026-12-25)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **events:** each SdkEvents subscription is its own, so unsubscribing one leaves another with the same callback (dfc27a8)
* **games:** a game that replaces a game is drawn as a new page in the same modal — on iOS the new modal did not come up while the old one was leaving (6bddc71)
* **games:** cancel pending opens on close and host removal (c0f9fa9)
* **games:** revalidate replacement after close callbacks (53615fb)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **popups:** "Copy" of a banner of a group shows its toast — the layer of <SdkPopupOverlay> keeps a toast at its root for the banners on the app's screen, which have no root over the screen of their own (0197a41)
* **popups:** a banner group of the priority rotation draws each banner as its own view, so the banner that takes the place of another one sends its show and counts its frequency, and the form of the previous one does not move over to it (ae59150)
* **popups:** a banner of a group stops checking whether it is on the screen once it is seen — the check ran every second for as long as the group stayed (2678a34)
* **popups:** a carousel of banners keeps its page when its width changes (a rotation) — the scroll offset follows the new width (7958bf3)
* **popups:** a popup of a trigger whose promo code and images came after the app left its screen, went to the background, dropped it from the list or switched the popups or their automatic presentation off is not shown, sends no show and spends no frequency; a popup of every screen is checked for the screen opened meanwhile (eb8da45)
* **popups:** a popup or a banner closed before it was shown — a countdown that ended on a page of a carousel nobody looked at, or at once — sends no close, as it sent no show (4b7a7ed)
* **popups:** a popup the new list sends unchanged stays the same object, and a banner group keeps the banner whose key and design are the same, so a list refresh no longer prepares the group's banners anew — the wheel keeps its prize and promo code, the form-first wheel remembers the sent form and sends no second prize (9a1939a)
* **popups:** the layer draws the record of the engine itself, not a copy — a popup drawn anew (a toast moving into a modal) keeps the wheel's prize and its promo_code set after the show (6ec36a1)
* **popups:** the popups and banners of one promo code list prepared at once wait for one promo_codes/fetch instead of sending one each (17e58a1)
* **popups:** while a game of the SDK holds the screen — it opens, is open or its modal is still leaving — the popups v3 of triggers and the manual ones wait without show and come up after it if they still fit (the same screen, the foreground, the list, frequency and limits), and the old in-app popups wait too; the game of a popup's button comes up at once in the popup's modal, the popup closes with close only once the game is on the screen and follows its fallback link if the game does not come up, its empty modal stays under the game until the game is gone, so iOS no longer loses a modal over the game's one and keeps the slot taken; an opening gives up after 15 s without the SDK's did (3f65328)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** a back swipe on the first v3 story closes the viewer as the web SDK does, and so does one over stories with nothing to show, which are marked viewed; a valid background opacity of a v3 text block replaces the alpha of an #RRGGBBAA or rgba() colour, which keeps its own alpha without one; a link to a story with nothing to show passes it on (08ee2f1)
* **sdk:** a call made right after deleteUserCredentials waits until the wipe is over on both platforms — Android starts its wipe after the native call returns, so a tracking event accepted meanwhile was wiped with the forgotten customer, where iOS's tracking line keeps it for the next one; JavaScript now hands the calls made after the wipe to the native module once it settled, and a failed wipe holds back nothing (f32c632)
* **sdk:** a forward swipe on the last v3 story marks it viewed and closes the viewer, and a vertical swipe longer than 100 up or down closes a v3 viewer, as the web SDK does; the legacy feed keeps its edges and its swipe down (4159eeb)
* **sdk:** a horizontal swipe in a v3 stories viewer counts only by its length past 100, as the web SDK's swipeLength, so a short fast flick neither changes the story nor closes the viewer at the first or last one; the legacy feed keeps 60 and the fling (3d7cf6d)
* **sdk:** a native deleteUserCredentials that fails no longer leaves the shop's JavaScript calls waiting — the device id, the session and the queue's state taken before the wipe come back, unless the native SDK told another device id meanwhile, and the calls made while it ran go with the customer they had (90b82bc)
* **sdk:** a push's code and type are strings wherever the SDK reads them — PushPayloadParser.typeAndCode writes a number as one, as the iOS parser does, and reads an id sent as { id } — and the default tap handling reads the push's event as it came, an APNs object or an FCM JSON string, and takes a direct APNs push without a message id as its own push, by its src, instead of the first push kept (c7c4119)
* **sdk:** a registered shop's push is drawn at once — its delivered event goes as it comes and is not waited for before the notification, opened follows delivered, and the headless task waits for the two at most ten seconds, so a request that hangs neither delays the push nor holds the task (e6dc838)
* **sdk:** a server popup of the native SDK is shown as it comes, since Android 2.55.0 and iOS 3.41.0 hand it over once its delay passed, so it no longer waits its delay twice; a popup this JavaScript gets itself, without the native module, still waits it (3ce8f0f)
* **sdk:** a server popup the native module held reaches its own shop — JavaScript keeps one subscription for every shop's popups and hands each to the listeners of its shop, and a popup no listener of its shop hears yet, the native replay to the first shop's listener among them, waits up to a minute for that shop's instance instead of being dropped; a released shop's held popups go (ec7155d)
* **sdk:** a shop registered without an instance sends the push events JavaScript sends for it to its apiDomain — PersonaClick.register hands the shop's hosts to the requests at once, as its instance will, and leaves a live instance its own (c86f97d)
* **sdk:** a skipped v3 stories slide is passed forward with its segment filled and stepped over backward without a new view, a start on it moves to the next shown slide, a story with nothing to show is passed and marked viewed while it stays in the bar, the viewer that has nothing to show closes without an empty screen, and back on the first slide of the first v3 story closes the viewer as the web SDK does; the legacy feed keeps its restart (b0a990a)
* **sdk:** a stories poll counts as answered exactly as hasAnswer of the web SDK — any non-empty option_ids, a non-empty text string or a rate that is a number — a saved answer that cannot be read is removed as an expired one is, and tests pin the order: a fresh feed's answer, then one sent in this process, then the saved record (645047c)
* **sdk:** a v3 product slide shows only its own buttons, without the kit's product button, and a v3 slide whose type is neither image nor video and that has no product is skipped without a view, as the web SDK does; the legacy feed keeps both (ce42e78)
* **sdk:** a v3 stories text block whose background opacity is the number 0 or false paints its colour opaque, as calculateOpacity of the web SDK takes any falsy opacity for none; only the strings 0 and 0% make it transparent (d50dabc)
* **sdk:** a vertical swipe closes a v3 stories viewer only by its length, past 100 up or down, as the web SDK does; a short fast flick no longer closes it, and the legacy feed keeps its rule (cdd3ca7)
* **sdk:** every promise of the Android module settles whatever its native call throws — the body of each method with a promise rejects with invalidArgument on any exception, as iOS does for an unexpected error, and a result the maps cannot hand over rejects with decoding — so the shop's start and the calls that wait for it can no longer hang (2d094c3)
* **sdk:** flush and deleteUserCredentials keep the order of the tracking calls around them — on iOS both run on the shop's tracking line, as Android's queue orders them, so a flush sends the events sent before it and a wipe takes them while the events sent after it wait for the next customer, and JavaScript hands both to the native module one step after the start, as a namespace's call, so a call made after them no longer overtakes them (8351d64)
* **sdk:** flush resolves with nothing on both platforms: Android's module answered null (cf349fb)
* **sdk:** getProbabilityToPurchase asks API v3 on the account host and reads the prediction from payload: the old path answers 503 (c1350f4)
* **sdk:** on Android the popups held while JavaScript could not hear them go to it in the order they came (703c772)
* **sdk:** on iOS a shop's tracking events reach its queue in the order JavaScript sent them: each waits on the shop's line for the one before it to be accepted or refused instead of starting in a task of its own, the banners, popupShown, the raw queue event and setSource with them; a refused event holds back none, and releaseShop drops the shop's line (4173090)
* **sdk:** paging a v3 stories viewer keeps 60 or a fast flick, as the platforms' pagers do; only the closing swipes — back on the first story and forward on the last — need a length past 100, as the web SDK (8147c35)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** popups v3 start on the native SDK: the engine the host turned on before the init hears that the native instance is ready, once per device id, and takes the next customer's list after deleteUserCredentials; the native SDKs do not pass popups_v3 of /init, so it starts with ignoreInitFlag only, and the log says so (542bf7b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **sdk:** recommend, search and tracking send the device's A/B segment, as Android, iOS and the JS SDK do; a recommender block under an A/B test no longer answers an error (f6c1954)
* **sdk:** review() without a channel sends the channel of the app's platform — android_app on Android, ios_app on iOS — where 4.x read the stream and sent ios_app for any stream but android, the default react-native too (ee8700f)
* **sdk:** Segment.type is a string on both platforms, empty when the server gives a segment none, as Android 2.55.0 and iOS 3.41.0 have it, and the module's maps take the native models whose agent message id may be null and whose agent product reason is never null (7cd7d3e)
* **sdk:** stories.get hands over a slide's and a text block's style the block does not set as "", as the contract and both native SDKs have it, in place of null (d659a31)
* **sdk:** text blocks of a stories slide start under the measured top of its body, so they no longer sit under the header row of a v3 slide (dc6e89a)
* **sdk:** the account's host by default is built from the API's address — the API's host with app. for api. — in place of the literal app.personaclick.ru, for the purchase prediction and for popups v3 alike, so the mirror's build, whose rules rewrite the API's address whole but would turn the literal into a host that does not exist, gets its own account host; the tests that pin the default host build it the same way (a51c7b6)
* **sdk:** the background opacity of a v3 stories text block is read as calculateOpacity of the web SDK — a number is a percent with or without %, so 0.5 is half a percent — and a colour with no opacity, or one out of 0–100, is painted opaque; the legacy feed keeps its fractions (a5f7b3a)
* **sdk:** the built-in texts of a stories poll are the web SDK's three English constants — Answer again, the send error and Send — replaced by the host's texts, the element's labels and, on a submit button, submit_label; the device and iOS preferred languages are no longer read for them (a8cac46)
* **sdk:** the built-in texts of a stories poll follow the language the user chose on an iOS device, not the app locale Intl reports, so an app without a Russian localization shows them in Russian on a Russian system; Android keeps the device locale (3eaf804)
* **sdk:** the colour of a v3 stories slide and the fills of a poll card are read by one parser — #RGB, #RRGGBB, #RRGGBBAA, rgb() and rgba() — and a slide painted by its background_color takes the kit scheme whose text contrasts more with it by WCAG, a translucent colour laid over the black of the viewer (d9c8740)
* **sdk:** the deprecated trackEvent sends what 4.0.26 sent — built as 4.x built it and handed to the native queue's raw push/custom entry, so a value or time with a fraction or past 32 bits is no longer refused — and tracking.custom takes time and value as whole 32-bit numbers on Android, iOS and without the native module alike, the range Android's native custom holds (3c663bb)
* **sdk:** the deprecated trackSource stores what 4.x stored — with the native module a source it takes goes there with the code as a string and replaces one kept 4.x's way, and a source the native SDKs do not take yet, slider, agent_search, an unknown type or an empty code, is stored in 4.x's keys instead of being dropped and moves to the native SDK at a later start once it takes it, within its 48 hours; what stays different is in Migrating to 5.0 (f876a21)
* **sdk:** the earlier data methods behave as in 4.0.26 with the native module too — they send their own requests from JavaScript with the parameters they are given and resolve with the server's answer and its errors as before, only the device id, the session and the A/B group are the native SDK's — pinned by a parity test against 4.0.26's requests and results; apiDomain and appDomain reach the JavaScript requests too (c670894)
* **sdk:** the header of a stories slide is drawn over the poll cards, its progress, close and share stay tappable when a card goes under them and its empty parts let taps through; a card keeps 16 from the sides and its bottom 16 above the sound button and products row when they show, else above the safe area (87767ca)
* **sdk:** the header row of a v3 stories slide takes the kit's SM Emphasized title and XS subtitle beside its 40 icon with a gap of 12, the same on all platforms (bcf32cc)
* **sdk:** the iOS module compiles on the old architecture without the codegen spec — PersonaClickNative.mm takes the spec, its conformance and getTurboModule only where the new architecture is on or the spec was generated, and is a plain event emitter otherwise, so the SDK runs in JavaScript there as the README says (cdce601)
* **sdk:** the popups of the native SDK's answers are shown by JavaScript as 4.0 showed its own — the native SDK draws none and hands each one over as the server sent it, so <SdkPopupOverlay> shows it, or the app's popupPresentationDelegate gets it, and it is reported shown through the native tracking; one that comes while JavaScript cannot hear it waits a minute for it (c8dd65a)
* **sdk:** the prediction's client_id is typed as the number API v3 sends (e7a6bfd)
* **sdk:** the push token 4.x kept in AsyncStorage goes to the native SDK on its start, unless the native SDK has it already — the app's push registration finds the kept token and sends nothing, so without this the native SDK never knew the shop's token, neither for getPushToken nor for its weekly resend (f122b69)
* **sdk:** the same answer gives the same models on Android and iOS — profile.get has an empty map for no custom properties, the server's [] too, profile.getOrders and its lines' products have null where a released model kept "" or 0 for none and taxFree false, a history message's campaignId is null for none and its statistics false, iOS reads an order product's discount as Android does and keeps its sales rate's shortest form — and the deprecated trackPurchase sends an attribution the two native purchases take differently, web_push_digest among them, as 4.0.26 sent it, through the native queue on both (e593b56)
* **sdk:** the SDK's Notifee background handler no longer replaces the app's — Notifee keeps one, so the SDK wraps notifee.onBackgroundEvent as it is imported and a handler the app sets afterwards runs beside the SDK's: both hear every event, the event's result is the app's, and the SDK's handling of its own notifications still runs when the app's fails (ddbbb91)
* **sdk:** the sound button of a v3 stories video shows once the video loads and has an audio track or the player cannot tell — an empty track list on iOS, built from the audio selection group, is not taken as silence — and is hidden only when Android confirms none; volume up unmutes only the open viewer, the button's choice alone is kept per shop, and v3 keeps its sound apart from the legacy viewers also without a shop (78e08f7)
* **sdk:** the typings of the v3 stories viewer carry its v3, positions, onSlideRestart, onStoryLeave and onHeaderPress props and the header element, and the gate test checks that each v3 prop of the viewer is typed and dropped by the kit (2f888d1)
* **sdk:** track() keeps its place among the tracking calls made around it — every call of the native module takes its turn when the app makes it and is handed over once the calls before it were, so a track whose fields are still being built holds the tracking.*, setSource and namespace calls made after it instead of being overtaken by them, and a call that fails holds back none (1ab9424)
* **sdk:** tracking in the story viewer no longer gets in the way of a tap: a product tap no longer throws a TypeError before its link opens, and a failed click or view no longer leaves an unhandled rejection (5ac1291)
* **stories:** a font of the project that the app registers later is found on the next showing (38337a5)
* **stories:** a widget's answer that comes after the visitor left its slide makes no goto_slide_id transition from the slide on the screen — the answer keeps the slide of the render it was given in (53e84fd)
* **stories:** posterWatch and setStoryState are declared before the render reads them — the media timeout of a slide under the poster watch and the dependencies of the stories' handle read them in their temporal dead zone (undefined once the build turns const into var) (c14f2a5)
* **stories:** the answers of the slide's widgets are kept on the device as the polls' and the web SDK's — 90 days under the shop, did, story and uniqid, read with the feed, written after an accepted answer and the previous one of a 409, the feed's answer winning and a saved one whose options are all gone dropped (5c83253)
* **stories:** the bar's cover videos pause while the bar itself is out of the window (27de49c)
* **stories:** the previous answer of a widget that a 409 returns brings its widget_score to the campaign as a new answer does, as in the web SDK, without widget_answer (2ef06a9)
* **stories:** the saved folder that comes after the visitor opened a story, or tapped the folder again, does not replace what is open (a8646aa)
* **ui:** a digit of the code typed where the caret was moved to goes after the typed ones, and an erase anywhere takes the last digit, so a caret dragged to the start can no longer put a digit before the others; the field keeps the caret at the end as before, a whole code pasted or filled in still replaces what was typed (ea693e5)
* **ui:** a failed read of the stored favorites no longer writes an empty list over them: the session keeps its changes in memory with a line in the log until deleteUserCredentials wipes the key; stored data that is not JSON is still replaced (480d091)
* **ui:** a group's feed shown again without a message of page 1: an older page on its way is dropped and asked for again when only page 1 was loaded too, it was made before the pages of the host shifted (613f958)
* **ui:** a group's feed shown again without a message of page 1: the deleted one has shifted the pages of the host, so the last loaded page is asked for again and nothing on their seam is lost; an older page on its way at that time is dropped and asked for anew (77a4791)
* **ui:** a group's feed: when the visible message is deleted, it leaves the list before the new come, so the nearest one left keeps its place; the docs say that a date is the host's text and is put right on the next showing after midnight; tests of the pages after the replaced feed and of the server's skipped pages from page 1 again (1eec2f5)
* **ui:** a hidden keyboard ends the typing of a number field (69d1741)
* **ui:** a kit product with a ready string price or imageUrl keeps its price and picture in the favorites even with a field the API also has (currency, picture, uniqid); only a numeric price or API fields without the kit's go through the API mapper (3d14d47)
* **ui:** a late answer no longer acts on a screen the host has covered: Create an account is off while the code goes, the code field takes the focus and the keyboard only on the screen on display (an answer that comes while it is hidden changes the step, the focus waits for the next showing), and the resend countdown ticks only there, counted from the clock when shown again; the kit's link takes disabled (48c4cf7)
* **ui:** a long label of the checkbox wraps in the width of its row with the box at its first line, instead of running past the edge (8fee46d)
* **ui:** a new value the host gives a row of its own on the subscriptions screen replaces the value saved there for good, so the host's later return to the former value shows instead of the saved one (159f380)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** a tap on the input field's end icon, as the rosette of a verified phone or e-mail in Personal info, focuses its field as a tap on the field does; nothing while the field is off; the icon is still an image for the screen reader (f67dfae)
* **ui:** a throwing validatePhone or formatPhone of the host is logged by its kind only, in the login, the registration and Personal info, never by its text, which may hold the phone (ea7a30b)
* **ui:** a totals row's value takes at most half of the row and wraps to the right, the label keeps the rest and at least a quarter, so a long value or a large font no longer squeezes the label out or runs past the edge (aae3c2b)
* **ui:** after ok the code step stops as well as locks: the countdown stands at the number the answer found, the code field gives up the focus and the keyboard and takes neither when the screen is shown again, also after a wrong code had left the focus waiting; the resend and the check share one busy state, so a resend's answer can come neither during a check nor after ok, now tested on both cases of the iOS review (bce2e6b)
* **ui:** an answer of the save that comes after new data of the host is read: the toast and onSaved as for any answer, and the host's data stay on the screen as the baseline with its marks; a host that writes the saved values itself and gives them as a new profile before it answers no longer loses Changes saved (1459273)
* **ui:** an order card keys its product previews by their place and id, so two lines of one product in an order are two previews with no duplicate keys (92a8029)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** balance of the account screen's loyalty card is required in the typings and the JSDoc, as on the other platforms; an empty string still leaves the card's header without it, and nothing changes at run time (b738544)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** dots are bars by default, the carousel block has paddings of 16 and its cards scroll to its edges (ee9616f)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** login and registration as on the other platforms: an empty cell of the code field shows "_" in Text/Hint; check-rosette in Brand on the code step and on success; the resend row of 28 with a Brand link instead of a ghost button; the code step 16 under the title; the screens give the host goBack() for the swipe of its navigator (code → phone or form, success → Continue) (28fbf4f)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** messages of a group shown again: page 1 is the truth of its stretch — an unknown message takes its place, a deleted one goes, the older pages stay; a known message with another date (midnight has passed) replaces the feed, so no old "Today" stands over "Yesterday"; the list always holds the visible row and goes to the new within 16 of the bottom, so iOS does not jump by a row it remembered; the date is a part of its message's row; the feed ends after five pages of repeats; "Mark all as read" done after the customer left and came back loads the groups again (8b40365)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** Next of the registration's form goes Name → Phone → E-mail with the keyboard up instead of closing it, Done on the e-mail closes it; the kit's input field gives its focus() and blur() through a ref and passes the host's submitBehavior, none by default as before (00ba271)
* **ui:** on Android a long press on the empty code field offers Paste again: the caret and the selection handles are transparent instead of hidden, as a hidden caret turns off the EditText's insertion controller and with it the Paste menu; iOS still hides the caret, the digits still go to the end (06b062d)
* **ui:** on Android drawn edge to edge, where the keyboard no longer shrinks the window (targetSdk 35+), the personal info keeps room under the keyboard at its bottom while it is open: the part of the screen under it, from the keyboard's top on the screen and the screen's place below the status bar; Save stands above the keyboard, the scroll gets lower and keeps the focused field, its error and Confirm e-mail in view; none once the keyboard goes, none where the window shrank itself, none on iOS, where the scroll's automatic insets do it (2fdcd64)
* **ui:** on Android drawn edge to edge, where the keyboard no longer shrinks the window, the login and the registration keep room under the keyboard at their bottom while it is open, as the personal info: the registration's Sign up and the code step's Confirm can be scrolled to with the keyboard up, the focused field and its error stay in view; none once the keyboard goes, none where the window shrank itself, none on iOS (0c452d3)
* **ui:** one sign-in and one registration per screen: after ok the code step is locked for good (the field, Confirm and the resend off, no second check), onSignedIn and Continue's onRegistered come once, and back after them does nothing and is not the host's, so a press while the host leaves the screen neither checks the code again nor goes back twice; the UI Kit puts a new screen in place of one done (1be69fe)
* **ui:** only a kit button's label next to an icon stays on one line with an ellipsis; a label without an icon wraps onto the next lines as before, so long story and popup button texts from the admin panel are not cut (d37e7a6)
* **ui:** order totals with only the total draw one divider above it, not two in a row; a divider stands only between parts that are there (e67a83a)
* **ui:** Personal info: a changed phoneVerified or emailVerified is no new data of the host, it changes its own check only; the fields, the customer's edits, the errors and the baseline stay, so confirming the e-mail keeps an unsaved last name; a mark the host changes while the save goes wins over what ok would set, the saved form still becomes the baseline; only a new profile replaces the fields; the docs say so (db5a9f3)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** Retry of an error of the orders, the subscriptions and the catalog stands in the middle under the text, not at the start of the column, where the kit's button keeps (061e5fc)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** TalkBack reads the digits of the code once: on Android the code field's text input has no accessibilityValue, which RN adds to the label's content description while the field's own text is the same digits; iOS keeps it, set on the text field itself (d75279c)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** the account's avatar takes its initials from the words of the name that have letters: a customer signed in by phone, whose name is the phone, gets an empty avatar, not "+(" (b4fc916)
* **ui:** the active list segment of the title's switch is the plain list icon (83c89fc)
* **ui:** the border of an order card takes its place, the paddings count from it (43b42c6)
* **ui:** the catalog spaces its parts by 16 and shows nothing found as the state with the magnifier (a5206ca)
* **ui:** the category title follows Figma: angle back, a title of 20/32, the view switch in the results row, hint crosses on the tags (9a77826)
* **ui:** the check-rosette 80 on the code step of the login and the registration and on the registration's success is Semantic/Success, the token of the personal info's verified mark, no longer Brand/Primary; the icon's shape, the buttons and the links stay as they were (6f59fc1)
* **ui:** the checkbox stands in the middle of its label's first line at any font scale: the line of 20 grows with the system's font and the box of 20 does not, so the box goes down by half the difference (3 at 1.3), and a smaller line goes down instead; a one-line label stands as it did before the label wrapped (9fcf621)
* **ui:** the chevron of the accordion is Text/Hint, its row is a button with a touch area of 44 (18d1d61)
* **ui:** the corner of a review photo that removes it is 28 and leaves the middle to the photo; the bin stands in the outer corner of its plate (c7c793f)
* **ui:** the cross of a primary tag is Text/Light Hint, the cross of every tag has a touch area of 44 (f1ae68a)
* **ui:** the cross of the filters title is Text/Hint (4c16ea7)
* **ui:** the cross of the in-app popup is Text/Secondary and has a label (5996263)
* **ui:** the dropdown stays off the system bars, a disabled toggle fades as one layer on Android, a long cart count grows away from the cart icon (3931d97)
* **ui:** the favorites card button says "Add to cart" by default and is drawn only with onProductAction; a null text takes it off, a text without a handler no longer draws a dead button (273fb47)
* **ui:** the feed of a message group: the date is over its messages again, not under: a row is one element, as the cell of an inverted list stacks its children from the bottom up (1783585)
* **ui:** the form of a review scrolls inside a scroll of the host on Android too (bc2c643)
* **ui:** the grid and the list of the products block have the paddings of 16 of the carousel (2713fe3)
* **ui:** the grid and the list of the products block keep their side paddings inside a list of the host (47e0575)
* **ui:** the header of the loyalty card keeps 20 between the logo and the balance (64ac04a)
* **ui:** the inactive bars of the dots are Semantic/Neutral Subtle (5dbc26d)
* **ui:** the input field's end icon is no stop of its own for a hardware keyboard and is off with its field, so the screen reader offers no action on an off field (d505d06)
* **ui:** the labels of the loyalty card are Regular, as in Wallet/Label (54f63f7)
* **ui:** the last card of an odd products grid keeps its column, an empty cell stands beside it instead of the card stretching across the row (9b51c4a)
* **ui:** the modal and alert bars have top corners of 24 and the alert's icons fade to 65 %; the drawer's back icon is Text/Secondary and its cross Text/Hint, as is the page title's cross (1e92b51)
* **ui:** the modal bar takes the dark palette in both schemes, and so does the kit inside it (6bd51e6)
* **ui:** the new review: Send review waits for the photos being picked; the menu and the photo viewer close with the screen, the product and the send, and do not open by themselves; another instance is the form anew. The reviews screen can be loaded again by its ref (28cc3c4)
* **ui:** the orders screen without a loader shows the Loader, not "no orders"; a loader given later makes the first load with the Loader and, when it fails, the error with Retry — only a list the host's loader answered stays through a reload and hides a reload's failure (3294213)
* **ui:** the orders screens as on the other platforms — the totals component is PersonalizationOrderTotalsView (PersonalizationOrderTotals is the data) with a value tone per row (success / warning / danger from the kit's Semantic, neutral by default), an emphasized title and the note in Text/Hint; the quantity badge comes from `quantityText` (was formatQuantity); an empty tab is a short hint text in the middle; the order screen's delivery is Text/Hint; a loader given to a shown screen that has not loaded with one loads at once; a kit button's label stays on one line and ends with an ellipsis when the button is narrowed, so three buttons fit the order screen's panel (c20f6c5)
* **ui:** the personal info after the review: a phone the customer did not change goes to save, onSaved and validatePhone as the host gave it, not as formatPhone shows it, and the raw one typed by hand is no change either; new data of the host are its raw values, so a formatPhone that comes later or shows otherwise re-formats an untouched phone only and keeps the edits; while a save goes the fields take no text, also one the keyboard commits after the tap, and the names have no autocorrection; onSaved, onError and the texts are the host's at the answer; Save with errors focuses the first field with one; a throwing onConfirmEmail does not break the screen, and the host's error text is shown but only its kind is logged; with the keyboard up, an error under the focused field and Confirm e-mail that comes while typing are scrolled above the pinned panel, as the content grows; the docs say that the same phone typed in another format stays as typed (32637ec)
* **ui:** the picture of a search suggestion is rounded by 12 (fc3c595)
* **ui:** the product card follows the master component: rounded image, the discount at the bottom left, the old price of 14/20 (8058c6f)
* **ui:** the product image is rounded by 12 on its own, as Image/Product photo (6394138)
* **ui:** the results and category screens have no padding above the title (c89c159)
* **ui:** the room under the keyboard is measured again on the screen root's layout while the keyboard is up and when the window changes, so a host that lifts the screen itself (KeyboardAvoidingView, its own inset) gets no hole and a rotation keeps no stale room; the place comes from measure against the keyboard's top on the screen, with no status bar's height, right with the bar hidden and in landscape; never more than the keyboard's height; a root that grows with its own padding is not measured again; a screen opened with the keyboard up takes Keyboard.metrics(), for the room and for the focused field; the docs say a keyboard changing its height without closing is not followed (65972fb)
* **ui:** the search results title has a padding of 8 at the bottom, the category one none (fe4c557)
* **ui:** the section title is 20/32 as in Title/Section (ad759f6)
* **ui:** the status bar of the photo viewer is light on Android too (33882b6)
* **ui:** the subscriptions screen asks check() only on its first showing and on a showing after a failed load, so unsaved changes outlive a screen on top (screenOpened still on each showing); a device the server does not know (check() rejects with the SDK's http 400, "Client not found") is all switches off with a working Save instead of the error; the Saved and save-error toasts show at the top, clear of Save and the warning (3bc06f7)
* **ui:** the subscriptions screen remembers the device id its check() was loaded for and, on a showing for another one or for none (deleteUserCredentials), asks check() again and drops the unsaved changes, so a screen kept in a stack or a tab no longer shows the former customer's switches (cbf0690)
* **ui:** the tail of a message mirrors from right to left (da7b0a2)
* **ui:** the text of the empty state is 18/28 (fe2eba0)
* **ui:** the toast's text has a line of 22, higher than the font, and the pill 14 above and below instead of 16: one line stays 50 high, as 16 + 18 + 16 of the mock-up, and Android no longer cuts the tails of g, p, y on the last line, of a toast of one line and of two, nor the ring of Å at the top (c512e72)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a native module brings a shop up on the native Android and iOS SDKs' new core and tells JavaScript its state, device id and session; nothing in the SDK's JavaScript uses it yet (8c8c082)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** a shop whose app names no stream runs as react-native on both platforms, as the contract has it — the native SDK starts it so, and the requests JavaScript still sends for it carry it, a registered shop and its push sent from JavaScript too; an app's own stream is kept, and without the native module the SDK sends what 4.x sent (8b03e27)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** on Android a tracking call settles once the native queue took the event, as on iOS: the module tracks through the bridges' tracking.queued of the Android SDK, pinned to its commit until v2.54.0, so an event the server refuses later no longer rejects it, and a tracking promise resolves with nothing on both platforms (cfebe5e)
* **sdk:** on iOS the notification history carries what it carries on Android — the module hands the answer's status and each message's channel, campaignId and statistics as Android's does, on the iOS SDK pinned to its revision until 3.41.0 — and the types say a message's fields are on both platforms and its statistics are booleans (5ba04f4)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** slider and agentSearch reach the native SDKs as their bridge-only raw sources — NamespaceArgs.sourceOf builds them with TrackingSource.fromWire on Android and TrackingSource(rawType:code:) on iOS, so an event's source, setSource and a purchase's recommendedBy go with slider and agent_search instead of being refused; the deprecated trackSource hands them to the native SDK and a start moves a stored one there, track sends them through the native tracking methods and trackPurchase through the native purchase (3679a3f)
* **sdk:** stories from the v3 feed behave as the web SDK's, drawn with the kit — media is decided by type, background_color paints a slide without media too with the kit scheme following it, text blocks default to the kit body size and read text_bold and text_italic, the header element shows its icon, title and subtitle and a tap sends click and opens its link, a button without a link only sends click, a story opens at the feed's start_position or where it was left in the session and its ring follows the feed's viewed and leaving it forward, view goes again on a restart of the first slide, the mute choice is kept on the device per shop and the button shows only for a video with sound, the share link is the slide's or the campaign's as is, and copying a promo code sends no click; the legacy feed keeps the kit's rules (c52edbe)
* **sdk:** stories v3 polls work as the web SDK's — an answer is kept on the device for 90 days under the shop, did, poll type, code, story and slide, read with the feed, written back to the feed element and to the device after a send, the feed's answer winning over it; a scale whose band asks a question asks it after the rate with a 5000-character comment sent as a second review of the same rate, then shows the band's success; answers and reviews carry source_type stories with the story and slide ids as strings instead of story_id and slide_id; the card shows what the web card shows in the kit's look, the scale coloured with the kit's Danger and Warning, placed at y_offset and lifted 16 above the slide's bottom; built-in texts follow the device language (f927be9)
* **sdk:** stories v3 requests carry the identity of the web SDK — the feed, the story by link and the events send shop_id, did, sid of the native session, segment as the device's A/B group (empty when unknown), stream (react-native when the shop names none) and testmode=true while the test mode of popups v3 is on; poll answers and reviews send the same without segment, and an event's story_id is a number when numeric and its slide_id a string (9fce785)
* **sdk:** the instance has flush, release and deleteUserCredentials of the contract: release stops it for good and every later call rejects with notInitialized, deleteUserCredentials forgets the customer in the native SDK and in what JavaScript still keeps — its device id and session, the stored identity, the source, the push token's date, the recent searches — and the push token goes to the next device id; without the native module JavaScript does the same itself (d530f2c)
* **sdk:** the namespaces are typed for apps — sdk.products, sdk.search and the rest with the contract's models, the earlier methods marked deprecated with their replacements — and notifications.setPushToken reports the provider the token was registered with (b0f1077)
* **sdk:** the namespaces' models are the contract's — a field the contract always fills is typed without null in stories, sliders, loyalty, reviews, the search agent and the product counters, clientId of the purchase prediction is a string, an order's sums are strings and its line's product an OrderProduct whose fields may be null, Query, ColorFilter, SizeFilter and ProductCounterTriggers are named, loyalty's currentTime is HH:MM, and on both platforms stories.get gives null for the style a block does not set and the search agent an empty reason for a product without one (bdf1ff4)
* **sdk:** the native module calls every namespace of the native SDKs (Android 2.53.0, iOS 3.40.0) through typed methods and hands their models to JavaScript as maps with the contract's field names; nothing in the SDK's JavaScript uses them yet (ef80133)
* **sdk:** the native module flushes, releases and forgets a shop's customer on the native SDKs — flush, releaseShop and deleteUserCredentials take the shop and settle as the native methods do, and a released shop is no longer told to JavaScript; nothing in the SDK's JavaScript uses them yet (8fa9e55)
* **sdk:** the native module starts a shop through the native SDKs' bridge entry (Android 2.52.0, iOS 3.39.0) and hands over the A/B group JavaScript kept; the stored group follows the native one (6353277)
* **sdk:** the package is 5.0.0-0, so the merge's patch bump publishes 5.0.0 (401f444)
* **sdk:** the package is 5.1.0-0, so the merge's patch bump publishes 5.1.0 (81c0ef2)
* **sdk:** the pushes match the contract — PushEvent is also the type of an event, delivered, opened, clicked or closed, PersonaClick.handlePush resolves with the shop the push went to or null and tracks nothing for a push without id and type, notifications.setPushToken takes hms on Android and refuses apns there as hms on iOS, and notifications.getHistory resolves with NotificationHistory, the server's status and the messages, an empty text of a message null on both platforms (bb55427)
* **sdk:** the rest of the contract closes in the bridge — notifications.setCallbacks and PersonaClick.setPushCallbacks hear each push the SDK handles as PushPayload once its event was accepted, once per event of a message, and onToken the tokens its own registration gets; getPushToken also knows the token the native SDK kept from an earlier start, read with the shop's snapshot; PersonaClick.setLogHandler hands the app the native SDKs' log messages as SdkLogMessage through the module's PersonaClickLog event; sendAdvertisingId reaches the native config; slider and agentSearch go to the module, which refuses them in NamespaceArgs.sourceOf until the native SDKs have them; an agent message without an id keeps a null one and a loyalty level without a code is none; Product, ProductCategory and ProductsListResponse are the contract's and 4.x's take the Legacy names; popupPresentationDelegate and the deprecated initPush are declared; the console log of requests comes only with debug and never carries the request's data, the push token or the /init answer (b4fa4a3)
* **sdk:** the root is the contract's — PersonaClick.instance and PersonaClick.register beside the released getInstance and registerShops, a lookup the app gets wrong throws a PersonaClickError of type unknownShop or ambiguousShop that the released UnknownShopIdError and AmbiguousShopError extend, initialize of a live shop returns it and keeps its configuration, the instance has shopId, deviceId and sessionId null while there is none, state and onStateChange, and PersonaClickConfig takes logLevel with debug as its deprecated form, deviceId, sendAdvertisingId, enableAutoPopupPresentation, needReInitialization and storageKey for the native SDK (777c2ea)
* **sdk:** tracking.purchase takes the contract's PurchaseTrackingRequest — the order and its PurchaseItem lines without quantity, the attribution as the call's source — and hands the native SDK, or the request sent from JavaScript, only the contract's fields with a warning about the others, while the deprecated trackPurchase takes 4.x's request as LegacyPurchaseTrackingRequest and sends it whole as before (8e0903e)
* **sdk:** TrackingSourceType has slider and agentSearch, as the contract has them — without the native module they are sent, with it an event or setSource with one is refused with invalidArgument before the module, since the native SDKs' TrackingSourceType has neither yet, and the earlier track with such a recommended_by goes through the native queue as it is (cd7011e)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **sdk:** with the native module a shop runs on the native SDK: its init, device id and session come from it, and tracking goes through its queue on disk — the contract's tracking namespace and the earlier track methods alike (bcb1e61)
* **sdk:** with the native module every namespace of the contract is sdk.<namespace>.<method> on the native SDK, tracking calls the native tracking methods instead of building its events, and the earlier methods delegate to the namespaces with the results they gave (a597a60)
* **sdk:** with the native module the push events and the token go to the native SDK — the events through the shop's queue once per message, with the A/B group and no session, the token by the week's rule with platform and push_provider as the platform has them — and a push of a shop not started in the process through its native push handling on Android; receiving stays in JavaScript and now installs its handlers before the permission and the token, tracks a dismissal as closed and a tap also when the app's callback takes it, keeps the push's own data in the notification it draws, reads src of a direct APNs push, and sets a background handler as the SDK is imported (08a1af6)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui): fillCode(code) of the login and the registration screens for a code the host got itself (SMS Retriever, User Consent:** on the code step it is input, the digits into the cells and a whole code checked at once; nothing on another step, while the code is checked or after ok, and the same code again is not checked again (454cc0b)
* **ui): the login and the registration take codeLength, the digits of the code (6 by default, as before:** as many cells in the code field, Confirm on and the check sent once all are typed, fillCode takes as many; not a number or less than 1 is 6, a fraction goes down (baa1067)
* **ui:** a product card takes a heart in the corner of its image, the lists, the recommender block and the results screens the ids of the favorite products; without onFavoriteChange nothing changes (b0dcadb)
* **ui:** an icon-only button is a square — LG 48, MD 40, SM 32 with the icon in the middle (f873729)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** deleteUserCredentials wipes the shop's favorites with their removal marks, as the kit's search history; an open favorites screen goes to its empty state and a block answer of the former customer is dropped (486ac26)
* **ui:** design system tokens and base components (525e59d)
* **ui:** dots as bars, the product gallery and the photo viewer use them (00b5921)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** favorites on the device — PersonalizationFavorites.of(sdk) sends wish / remove_wish and keeps removal marks, PersonalizationFavoritesScreen merges the optional favorites block and reports the screen code "favorites" (3a6e3c9)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** login and registration by an SMS code: the kit's code field PersonalizationCodeField, the screens PersonalizationLoginScreen and PersonalizationRegistrationScreen, the codes from the host's PersonalizationAuthSource with the answers PersonalizationAuthResult (04cd187)
* **ui:** messages screens: PersonalizationMessagesScreen — the groups of what the shop has sent, with the unread and "Mark all as read" — and PersonalizationMessageGroupScreen — a group's feed by date, opened at the newest, older pages over it; the data come from the host's loadGroups and loadMessages(page); PersonalizationMessage takes an optional onPress (e651136)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** PersonalizationAccountScreen — the account main screen of the kit: the host's profile (initials from the name, the pencil with onEdit) and loyalty card ("bonuses", "LEVEL", loyaltyCardProps for fine-tuning), the menu Orders, Favorites, Messages, Reviews, Subscriptions, Log out — an item only with its handler, badges above zero, no arrow on Log out, which only calls onLogout; the screen code "account" (4fb19b5)
* **ui:** PersonalizationCartBar — the total of the cart (cb838c9)
* **ui:** PersonalizationCartItem — a product of the cart; a number field hands over the typed value when the typing ends (213b935)
* **ui:** PersonalizationCategoryCard (421096b)
* **ui:** PersonalizationDrawer — a full-screen menu of categories (367a600)
* **ui:** PersonalizationDropdown — a single choice menu under its anchor (f07822e)
* **ui:** PersonalizationFieldLabel and PersonalizationFieldMessage; the input field takes a label, a message and the error look, the number and password types, and draws its icons as designed — the magnifier Text/Secondary, the cross and the arrow Text/Hint (99ffb29)
* **ui:** PersonalizationHeader, PersonalizationProgressBar, PersonalizationState and PersonalizationMenuItem; a button is a button to the screen reader and takes its label (1ac0410)
* **ui:** PersonalizationHeartBadge, PersonalizationRatingFull and PersonalizationReviewStars (b1bf5e6)
* **ui:** PersonalizationMessage — an incoming message (1206b9c)
* **ui:** PersonalizationMessageGroup (bda5251)
* **ui:** PersonalizationOrderCard (0892ff8)
* **ui:** PersonalizationOrderProduct (e2f8077)
* **ui:** PersonalizationOrdersScreen and PersonalizationOrderScreen — the account's orders from the host: the list loads them through loadOrders on each showing (the loaded list stays while it reloads and when a reload fails, onError), Current / Finished tabs by `finished` on a full-width button group (Finished when there are no current ones), the kit's order cards, State with "Place an order" when there are none; the order screen with its head, products, the new PersonalizationOrderTotals block and a pinned Repeat / Return / Cancel bar, each button only with its handler; screen codes "orders" and "order" (8edb38b)
* **ui:** PersonalizationPageTitle, PersonalizationSectionTitle, PersonalizationMessageDate, PersonalizationModalBar and PersonalizationAlertBar; the typings are checked to declare what the kit exports (a955e88)
* **ui:** PersonalizationProductGallery — the pictures of a product (7043b3e)
* **ui:** PersonalizationProductReview (34a6294)
* **ui:** PersonalizationProfileCard (e669858)
* **ui:** PersonalizationProfileEditScreen, the customer's personal info: the avatar of 80 with the initials of the first and the last name, First name (required), Last name, Phone (may be empty; a non-empty one is checked by validatePhone of the host), E-mail (optional, x@y.z) as fields MD with labels 16 apart, Confirm e-mail with onConfirmEmail of the host, and Save pinned in a panel of 80; no password, as the kit signs in by an SMS code. The data are the host's profile with phoneVerified and emailVerified, a filled check rosette in Semantic/Success at the end of a verified value while it is unchanged; Save is on with a change only, checks the fields, then save(form) of the host once, with the fields off: ok is the toast Changes saved and the new baseline, error the toast of its message or the kit's text; an answer after the screen is gone or after new data of the host is not read; new values of the host replace the fields. PersonalizationProfileSaveResult ok and error(message?); the popups code profile. The input field takes iconEnd, iconEndColor and iconEndLabel, an icon at the end of an input (322801a)
* **ui:** PersonalizationRadioGroup — a list of radios with a single choice, and its gallery entry (ec6a41e)
* **ui:** PersonalizationRatingBars (1ab0b80)
* **ui:** PersonalizationRatingSummary (fa66b61)
* **ui:** PersonalizationReviewedProduct (c573b9a)
* **ui:** PersonalizationReviewPhotos (7d7078d)
* **ui:** PersonalizationReviewPhotoViewer — the photos of a review full screen (da6396e)
* **ui:** PersonalizationStatus and PersonalizationAvatar (7cf85df)
* **ui:** PersonalizationSubscriptionsScreen — check() on each showing, toggles of the service, promo and other messages mapped to the API's flags, Save sends only the changed flags with the host's rows, Unsubscribe from all as an action, the kit's alert bar when the last service channel goes off, the screen code "subscriptions" (0505296)
* **ui:** PersonalizationToggle, PersonalizationRadio and PersonalizationRadioWithLabel (20f98cf)
* **ui:** PersonalizationUserReview (dc2a78a)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the action of the cart bar can be disabled (87446e8)
* **ui:** the avatar takes info, success, warning and danger grounds (580755e)
* **ui:** the badge takes primary, secondary, success and info, the button group text segments and the secondary view, the checkbox with a label the SM size; a disabled check mark is Text/Light Hint and the rating star Warning Subtle or Neutral Subtle (0fdac17)
* **ui:** the check-shield icon of the popup's icon view, shown in the gallery (07cc757)
* **ui:** the dots can stand on dark (9aba3f1)
* **ui:** the favorites' empty state shows the kit's outline heart, as in the mock-up, and the screen's title scrolls with the grid, as on the category and search screens (07b05ef)
* **ui:** the heart badge takes the LG size of 32 (3651ac2)
* **ui:** the icon view of the in-app popup draws check-shield when the host gives no icon (4ae842b)
* **ui:** the icons of the kit's base components join the set, as drawn in their own boxes (5136584)
* **ui:** the input field takes the host's keyboard, autofill, capitals, autocorrection and return key, and tells the host when it gets the focus (a6e4e2c)
* **ui:** the instant search field can take the focus as it appears (autoFocus) (7d52d6e)
* **ui:** the kit's tokens follow the updated design — the semantic heavy and subtle steps, success, the neutral ramps, the brand steps, the survey ground, the disabled opacity and the Medium weight; a light text field is white and a dark Neutral Subtle is #333333 (457da1c)
* **ui:** the reviews of the account: PersonalizationReviewsScreen — what the customer has left, by pages, with the row of the products that wait for a review; PersonalizationNewReviewScreen — the form of a review with a draft per product, Previous and Next, photos when the host can add them; a user review can show its state (5a65d6a)
* **ui:** the text input field can take many lines (ccf2558)
* **ui:** the title of a category takes an arrow to its subcategories; the category screen hands it to the host (52fd142)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### Performance Improvements

* **sdk:** a v3 stories feed reuses the did it was loaded with instead of queueing for it again, and reads the saved poll answers and the mute choice at once (625e88c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 5.1.2 (2026-12-25)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **events:** each SdkEvents subscription is its own, so unsubscribing one leaves another with the same callback (dfc27a8)
* **games:** a game that replaces a game is drawn as a new page in the same modal — on iOS the new modal did not come up while the old one was leaving (6bddc71)
* **games:** cancel pending opens on close and host removal (c0f9fa9)
* **games:** revalidate replacement after close callbacks (53615fb)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **popups:** "Copy" of a banner of a group shows its toast — the layer of <SdkPopupOverlay> keeps a toast at its root for the banners on the app's screen, which have no root over the screen of their own (0197a41)
* **popups:** a banner group of the priority rotation draws each banner as its own view, so the banner that takes the place of another one sends its show and counts its frequency, and the form of the previous one does not move over to it (ae59150)
* **popups:** a banner of a group stops checking whether it is on the screen once it is seen — the check ran every second for as long as the group stayed (2678a34)
* **popups:** a carousel of banners keeps its page when its width changes (a rotation) — the scroll offset follows the new width (7958bf3)
* **popups:** a popup of a trigger whose promo code and images came after the app left its screen, went to the background, dropped it from the list or switched the popups or their automatic presentation off is not shown, sends no show and spends no frequency; a popup of every screen is checked for the screen opened meanwhile (eb8da45)
* **popups:** a popup or a banner closed before it was shown — a countdown that ended on a page of a carousel nobody looked at, or at once — sends no close, as it sent no show (4b7a7ed)
* **popups:** a popup the new list sends unchanged stays the same object, and a banner group keeps the banner whose key and design are the same, so a list refresh no longer prepares the group's banners anew — the wheel keeps its prize and promo code, the form-first wheel remembers the sent form and sends no second prize (9a1939a)
* **popups:** the layer draws the record of the engine itself, not a copy — a popup drawn anew (a toast moving into a modal) keeps the wheel's prize and its promo_code set after the show (6ec36a1)
* **popups:** the popups and banners of one promo code list prepared at once wait for one promo_codes/fetch instead of sending one each (17e58a1)
* **popups:** while a game of the SDK holds the screen — it opens, is open or its modal is still leaving — the popups v3 of triggers and the manual ones wait without show and come up after it if they still fit (the same screen, the foreground, the list, frequency and limits), and the old in-app popups wait too; the game of a popup's button comes up at once in the popup's modal, the popup closes with close only once the game is on the screen and follows its fallback link if the game does not come up, its empty modal stays under the game until the game is gone, so iOS no longer loses a modal over the game's one and keeps the slot taken; an opening gives up after 15 s without the SDK's did (3f65328)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** a back swipe on the first v3 story closes the viewer as the web SDK does, and so does one over stories with nothing to show, which are marked viewed; a valid background opacity of a v3 text block replaces the alpha of an #RRGGBBAA or rgba() colour, which keeps its own alpha without one; a link to a story with nothing to show passes it on (08ee2f1)
* **sdk:** a call made right after deleteUserCredentials waits until the wipe is over on both platforms — Android starts its wipe after the native call returns, so a tracking event accepted meanwhile was wiped with the forgotten customer, where iOS's tracking line keeps it for the next one; JavaScript now hands the calls made after the wipe to the native module once it settled, and a failed wipe holds back nothing (f32c632)
* **sdk:** a forward swipe on the last v3 story marks it viewed and closes the viewer, and a vertical swipe longer than 100 up or down closes a v3 viewer, as the web SDK does; the legacy feed keeps its edges and its swipe down (4159eeb)
* **sdk:** a horizontal swipe in a v3 stories viewer counts only by its length past 100, as the web SDK's swipeLength, so a short fast flick neither changes the story nor closes the viewer at the first or last one; the legacy feed keeps 60 and the fling (3d7cf6d)
* **sdk:** a native deleteUserCredentials that fails no longer leaves the shop's JavaScript calls waiting — the device id, the session and the queue's state taken before the wipe come back, unless the native SDK told another device id meanwhile, and the calls made while it ran go with the customer they had (90b82bc)
* **sdk:** a push's code and type are strings wherever the SDK reads them — PushPayloadParser.typeAndCode writes a number as one, as the iOS parser does, and reads an id sent as { id } — and the default tap handling reads the push's event as it came, an APNs object or an FCM JSON string, and takes a direct APNs push without a message id as its own push, by its src, instead of the first push kept (c7c4119)
* **sdk:** a registered shop's push is drawn at once — its delivered event goes as it comes and is not waited for before the notification, opened follows delivered, and the headless task waits for the two at most ten seconds, so a request that hangs neither delays the push nor holds the task (e6dc838)
* **sdk:** a server popup of the native SDK is shown as it comes, since Android 2.55.0 and iOS 3.41.0 hand it over once its delay passed, so it no longer waits its delay twice; a popup this JavaScript gets itself, without the native module, still waits it (3ce8f0f)
* **sdk:** a server popup the native module held reaches its own shop — JavaScript keeps one subscription for every shop's popups and hands each to the listeners of its shop, and a popup no listener of its shop hears yet, the native replay to the first shop's listener among them, waits up to a minute for that shop's instance instead of being dropped; a released shop's held popups go (ec7155d)
* **sdk:** a shop registered without an instance sends the push events JavaScript sends for it to its apiDomain — PersonaClick.register hands the shop's hosts to the requests at once, as its instance will, and leaves a live instance its own (c86f97d)
* **sdk:** a skipped v3 stories slide is passed forward with its segment filled and stepped over backward without a new view, a start on it moves to the next shown slide, a story with nothing to show is passed and marked viewed while it stays in the bar, the viewer that has nothing to show closes without an empty screen, and back on the first slide of the first v3 story closes the viewer as the web SDK does; the legacy feed keeps its restart (b0a990a)
* **sdk:** a stories poll counts as answered exactly as hasAnswer of the web SDK — any non-empty option_ids, a non-empty text string or a rate that is a number — a saved answer that cannot be read is removed as an expired one is, and tests pin the order: a fresh feed's answer, then one sent in this process, then the saved record (645047c)
* **sdk:** a v3 product slide shows only its own buttons, without the kit's product button, and a v3 slide whose type is neither image nor video and that has no product is skipped without a view, as the web SDK does; the legacy feed keeps both (ce42e78)
* **sdk:** a v3 stories text block whose background opacity is the number 0 or false paints its colour opaque, as calculateOpacity of the web SDK takes any falsy opacity for none; only the strings 0 and 0% make it transparent (d50dabc)
* **sdk:** a vertical swipe closes a v3 stories viewer only by its length, past 100 up or down, as the web SDK does; a short fast flick no longer closes it, and the legacy feed keeps its rule (cdd3ca7)
* **sdk:** every promise of the Android module settles whatever its native call throws — the body of each method with a promise rejects with invalidArgument on any exception, as iOS does for an unexpected error, and a result the maps cannot hand over rejects with decoding — so the shop's start and the calls that wait for it can no longer hang (2d094c3)
* **sdk:** flush and deleteUserCredentials keep the order of the tracking calls around them — on iOS both run on the shop's tracking line, as Android's queue orders them, so a flush sends the events sent before it and a wipe takes them while the events sent after it wait for the next customer, and JavaScript hands both to the native module one step after the start, as a namespace's call, so a call made after them no longer overtakes them (8351d64)
* **sdk:** flush resolves with nothing on both platforms: Android's module answered null (cf349fb)
* **sdk:** getProbabilityToPurchase asks API v3 on the account host and reads the prediction from payload: the old path answers 503 (c1350f4)
* **sdk:** on Android the popups held while JavaScript could not hear them go to it in the order they came (703c772)
* **sdk:** on iOS a shop's tracking events reach its queue in the order JavaScript sent them: each waits on the shop's line for the one before it to be accepted or refused instead of starting in a task of its own, the banners, popupShown, the raw queue event and setSource with them; a refused event holds back none, and releaseShop drops the shop's line (4173090)
* **sdk:** paging a v3 stories viewer keeps 60 or a fast flick, as the platforms' pagers do; only the closing swipes — back on the first story and forward on the last — need a length past 100, as the web SDK (8147c35)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **sdk:** recommend, search and tracking send the device's A/B segment, as Android, iOS and the JS SDK do; a recommender block under an A/B test no longer answers an error (f6c1954)
* **sdk:** review() without a channel sends the channel of the app's platform — android_app on Android, ios_app on iOS — where 4.x read the stream and sent ios_app for any stream but android, the default react-native too (ee8700f)
* **sdk:** Segment.type is a string on both platforms, empty when the server gives a segment none, as Android 2.55.0 and iOS 3.41.0 have it, and the module's maps take the native models whose agent message id may be null and whose agent product reason is never null (7cd7d3e)
* **sdk:** stories.get hands over a slide's and a text block's style the block does not set as "", as the contract and both native SDKs have it, in place of null (d659a31)
* **sdk:** text blocks of a stories slide start under the measured top of its body, so they no longer sit under the header row of a v3 slide (dc6e89a)
* **sdk:** the account's host by default is built from the API's address — the API's host with app. for api. — in place of the literal app.personaclick.ru, for the purchase prediction and for popups v3 alike, so the mirror's build, whose rules rewrite the API's address whole but would turn the literal into a host that does not exist, gets its own account host; the tests that pin the default host build it the same way (a51c7b6)
* **sdk:** the background opacity of a v3 stories text block is read as calculateOpacity of the web SDK — a number is a percent with or without %, so 0.5 is half a percent — and a colour with no opacity, or one out of 0–100, is painted opaque; the legacy feed keeps its fractions (a5f7b3a)
* **sdk:** the built-in texts of a stories poll are the web SDK's three English constants — Answer again, the send error and Send — replaced by the host's texts, the element's labels and, on a submit button, submit_label; the device and iOS preferred languages are no longer read for them (a8cac46)
* **sdk:** the built-in texts of a stories poll follow the language the user chose on an iOS device, not the app locale Intl reports, so an app without a Russian localization shows them in Russian on a Russian system; Android keeps the device locale (3eaf804)
* **sdk:** the colour of a v3 stories slide and the fills of a poll card are read by one parser — #RGB, #RRGGBB, #RRGGBBAA, rgb() and rgba() — and a slide painted by its background_color takes the kit scheme whose text contrasts more with it by WCAG, a translucent colour laid over the black of the viewer (d9c8740)
* **sdk:** the deprecated trackEvent sends what 4.0.26 sent — built as 4.x built it and handed to the native queue's raw push/custom entry, so a value or time with a fraction or past 32 bits is no longer refused — and tracking.custom takes time and value as whole 32-bit numbers on Android, iOS and without the native module alike, the range Android's native custom holds (3c663bb)
* **sdk:** the deprecated trackSource stores what 4.x stored — with the native module a source it takes goes there with the code as a string and replaces one kept 4.x's way, and a source the native SDKs do not take yet, slider, agent_search, an unknown type or an empty code, is stored in 4.x's keys instead of being dropped and moves to the native SDK at a later start once it takes it, within its 48 hours; what stays different is in Migrating to 5.0 (f876a21)
* **sdk:** the earlier data methods behave as in 4.0.26 with the native module too — they send their own requests from JavaScript with the parameters they are given and resolve with the server's answer and its errors as before, only the device id, the session and the A/B group are the native SDK's — pinned by a parity test against 4.0.26's requests and results; apiDomain and appDomain reach the JavaScript requests too (c670894)
* **sdk:** the header of a stories slide is drawn over the poll cards, its progress, close and share stay tappable when a card goes under them and its empty parts let taps through; a card keeps 16 from the sides and its bottom 16 above the sound button and products row when they show, else above the safe area (87767ca)
* **sdk:** the header row of a v3 stories slide takes the kit's SM Emphasized title and XS subtitle beside its 40 icon with a gap of 12, the same on all platforms (bcf32cc)
* **sdk:** the iOS module compiles on the old architecture without the codegen spec — PersonaClickNative.mm takes the spec, its conformance and getTurboModule only where the new architecture is on or the spec was generated, and is a plain event emitter otherwise, so the SDK runs in JavaScript there as the README says (cdce601)
* **sdk:** the popups of the native SDK's answers are shown by JavaScript as 4.0 showed its own — the native SDK draws none and hands each one over as the server sent it, so <SdkPopupOverlay> shows it, or the app's popupPresentationDelegate gets it, and it is reported shown through the native tracking; one that comes while JavaScript cannot hear it waits a minute for it (c8dd65a)
* **sdk:** the prediction's client_id is typed as the number API v3 sends (e7a6bfd)
* **sdk:** the push token 4.x kept in AsyncStorage goes to the native SDK on its start, unless the native SDK has it already — the app's push registration finds the kept token and sends nothing, so without this the native SDK never knew the shop's token, neither for getPushToken nor for its weekly resend (f122b69)
* **sdk:** the same answer gives the same models on Android and iOS — profile.get has an empty map for no custom properties, the server's [] too, profile.getOrders and its lines' products have null where a released model kept "" or 0 for none and taxFree false, a history message's campaignId is null for none and its statistics false, iOS reads an order product's discount as Android does and keeps its sales rate's shortest form — and the deprecated trackPurchase sends an attribution the two native purchases take differently, web_push_digest among them, as 4.0.26 sent it, through the native queue on both (e593b56)
* **sdk:** the SDK's Notifee background handler no longer replaces the app's — Notifee keeps one, so the SDK wraps notifee.onBackgroundEvent as it is imported and a handler the app sets afterwards runs beside the SDK's: both hear every event, the event's result is the app's, and the SDK's handling of its own notifications still runs when the app's fails (ddbbb91)
* **sdk:** the sound button of a v3 stories video shows once the video loads and has an audio track or the player cannot tell — an empty track list on iOS, built from the audio selection group, is not taken as silence — and is hidden only when Android confirms none; volume up unmutes only the open viewer, the button's choice alone is kept per shop, and v3 keeps its sound apart from the legacy viewers also without a shop (78e08f7)
* **sdk:** the typings of the v3 stories viewer carry its v3, positions, onSlideRestart, onStoryLeave and onHeaderPress props and the header element, and the gate test checks that each v3 prop of the viewer is typed and dropped by the kit (2f888d1)
* **sdk:** track() keeps its place among the tracking calls made around it — every call of the native module takes its turn when the app makes it and is handed over once the calls before it were, so a track whose fields are still being built holds the tracking.*, setSource and namespace calls made after it instead of being overtaken by them, and a call that fails holds back none (1ab9424)
* **sdk:** tracking in the story viewer no longer gets in the way of a tap: a product tap no longer throws a TypeError before its link opens, and a failed click or view no longer leaves an unhandled rejection (5ac1291)
* **stories:** a font of the project that the app registers later is found on the next showing (38337a5)
* **stories:** a widget's answer that comes after the visitor left its slide makes no goto_slide_id transition from the slide on the screen — the answer keeps the slide of the render it was given in (53e84fd)
* **stories:** posterWatch and setStoryState are declared before the render reads them — the media timeout of a slide under the poster watch and the dependencies of the stories' handle read them in their temporal dead zone (undefined once the build turns const into var) (c14f2a5)
* **stories:** the answers of the slide's widgets are kept on the device as the polls' and the web SDK's — 90 days under the shop, did, story and uniqid, read with the feed, written after an accepted answer and the previous one of a 409, the feed's answer winning and a saved one whose options are all gone dropped (5c83253)
* **stories:** the bar's cover videos pause while the bar itself is out of the window (27de49c)
* **stories:** the previous answer of a widget that a 409 returns brings its widget_score to the campaign as a new answer does, as in the web SDK, without widget_answer (2ef06a9)
* **stories:** the saved folder that comes after the visitor opened a story, or tapped the folder again, does not replace what is open (a8646aa)
* **ui:** a digit of the code typed where the caret was moved to goes after the typed ones, and an erase anywhere takes the last digit, so a caret dragged to the start can no longer put a digit before the others; the field keeps the caret at the end as before, a whole code pasted or filled in still replaces what was typed (ea693e5)
* **ui:** a failed read of the stored favorites no longer writes an empty list over them: the session keeps its changes in memory with a line in the log until deleteUserCredentials wipes the key; stored data that is not JSON is still replaced (480d091)
* **ui:** a group's feed shown again without a message of page 1: an older page on its way is dropped and asked for again when only page 1 was loaded too, it was made before the pages of the host shifted (613f958)
* **ui:** a group's feed shown again without a message of page 1: the deleted one has shifted the pages of the host, so the last loaded page is asked for again and nothing on their seam is lost; an older page on its way at that time is dropped and asked for anew (77a4791)
* **ui:** a group's feed: when the visible message is deleted, it leaves the list before the new come, so the nearest one left keeps its place; the docs say that a date is the host's text and is put right on the next showing after midnight; tests of the pages after the replaced feed and of the server's skipped pages from page 1 again (1eec2f5)
* **ui:** a hidden keyboard ends the typing of a number field (69d1741)
* **ui:** a kit product with a ready string price or imageUrl keeps its price and picture in the favorites even with a field the API also has (currency, picture, uniqid); only a numeric price or API fields without the kit's go through the API mapper (3d14d47)
* **ui:** a late answer no longer acts on a screen the host has covered: Create an account is off while the code goes, the code field takes the focus and the keyboard only on the screen on display (an answer that comes while it is hidden changes the step, the focus waits for the next showing), and the resend countdown ticks only there, counted from the clock when shown again; the kit's link takes disabled (48c4cf7)
* **ui:** a long label of the checkbox wraps in the width of its row with the box at its first line, instead of running past the edge (8fee46d)
* **ui:** a new value the host gives a row of its own on the subscriptions screen replaces the value saved there for good, so the host's later return to the former value shows instead of the saved one (159f380)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** a tap on the input field's end icon, as the rosette of a verified phone or e-mail in Personal info, focuses its field as a tap on the field does; nothing while the field is off; the icon is still an image for the screen reader (f67dfae)
* **ui:** a throwing validatePhone or formatPhone of the host is logged by its kind only, in the login, the registration and Personal info, never by its text, which may hold the phone (ea7a30b)
* **ui:** a totals row's value takes at most half of the row and wraps to the right, the label keeps the rest and at least a quarter, so a long value or a large font no longer squeezes the label out or runs past the edge (aae3c2b)
* **ui:** after ok the code step stops as well as locks: the countdown stands at the number the answer found, the code field gives up the focus and the keyboard and takes neither when the screen is shown again, also after a wrong code had left the focus waiting; the resend and the check share one busy state, so a resend's answer can come neither during a check nor after ok, now tested on both cases of the iOS review (bce2e6b)
* **ui:** an answer of the save that comes after new data of the host is read: the toast and onSaved as for any answer, and the host's data stay on the screen as the baseline with its marks; a host that writes the saved values itself and gives them as a new profile before it answers no longer loses Changes saved (1459273)
* **ui:** an order card keys its product previews by their place and id, so two lines of one product in an order are two previews with no duplicate keys (92a8029)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** balance of the account screen's loyalty card is required in the typings and the JSDoc, as on the other platforms; an empty string still leaves the card's header without it, and nothing changes at run time (b738544)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** dots are bars by default, the carousel block has paddings of 16 and its cards scroll to its edges (ee9616f)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** login and registration as on the other platforms: an empty cell of the code field shows "_" in Text/Hint; check-rosette in Brand on the code step and on success; the resend row of 28 with a Brand link instead of a ghost button; the code step 16 under the title; the screens give the host goBack() for the swipe of its navigator (code → phone or form, success → Continue) (28fbf4f)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** messages of a group shown again: page 1 is the truth of its stretch — an unknown message takes its place, a deleted one goes, the older pages stay; a known message with another date (midnight has passed) replaces the feed, so no old "Today" stands over "Yesterday"; the list always holds the visible row and goes to the new within 16 of the bottom, so iOS does not jump by a row it remembered; the date is a part of its message's row; the feed ends after five pages of repeats; "Mark all as read" done after the customer left and came back loads the groups again (8b40365)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** Next of the registration's form goes Name → Phone → E-mail with the keyboard up instead of closing it, Done on the e-mail closes it; the kit's input field gives its focus() and blur() through a ref and passes the host's submitBehavior, none by default as before (00ba271)
* **ui:** on Android a long press on the empty code field offers Paste again: the caret and the selection handles are transparent instead of hidden, as a hidden caret turns off the EditText's insertion controller and with it the Paste menu; iOS still hides the caret, the digits still go to the end (06b062d)
* **ui:** on Android drawn edge to edge, where the keyboard no longer shrinks the window (targetSdk 35+), the personal info keeps room under the keyboard at its bottom while it is open: the part of the screen under it, from the keyboard's top on the screen and the screen's place below the status bar; Save stands above the keyboard, the scroll gets lower and keeps the focused field, its error and Confirm e-mail in view; none once the keyboard goes, none where the window shrank itself, none on iOS, where the scroll's automatic insets do it (2fdcd64)
* **ui:** on Android drawn edge to edge, where the keyboard no longer shrinks the window, the login and the registration keep room under the keyboard at their bottom while it is open, as the personal info: the registration's Sign up and the code step's Confirm can be scrolled to with the keyboard up, the focused field and its error stay in view; none once the keyboard goes, none where the window shrank itself, none on iOS (0c452d3)
* **ui:** one sign-in and one registration per screen: after ok the code step is locked for good (the field, Confirm and the resend off, no second check), onSignedIn and Continue's onRegistered come once, and back after them does nothing and is not the host's, so a press while the host leaves the screen neither checks the code again nor goes back twice; the UI Kit puts a new screen in place of one done (1be69fe)
* **ui:** only a kit button's label next to an icon stays on one line with an ellipsis; a label without an icon wraps onto the next lines as before, so long story and popup button texts from the admin panel are not cut (d37e7a6)
* **ui:** order totals with only the total draw one divider above it, not two in a row; a divider stands only between parts that are there (e67a83a)
* **ui:** Personal info: a changed phoneVerified or emailVerified is no new data of the host, it changes its own check only; the fields, the customer's edits, the errors and the baseline stay, so confirming the e-mail keeps an unsaved last name; a mark the host changes while the save goes wins over what ok would set, the saved form still becomes the baseline; only a new profile replaces the fields; the docs say so (db5a9f3)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** Retry of an error of the orders, the subscriptions and the catalog stands in the middle under the text, not at the start of the column, where the kit's button keeps (061e5fc)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** TalkBack reads the digits of the code once: on Android the code field's text input has no accessibilityValue, which RN adds to the label's content description while the field's own text is the same digits; iOS keeps it, set on the text field itself (d75279c)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** the account's avatar takes its initials from the words of the name that have letters: a customer signed in by phone, whose name is the phone, gets an empty avatar, not "+(" (b4fc916)
* **ui:** the active list segment of the title's switch is the plain list icon (83c89fc)
* **ui:** the border of an order card takes its place, the paddings count from it (43b42c6)
* **ui:** the catalog spaces its parts by 16 and shows nothing found as the state with the magnifier (a5206ca)
* **ui:** the category title follows Figma: angle back, a title of 20/32, the view switch in the results row, hint crosses on the tags (9a77826)
* **ui:** the check-rosette 80 on the code step of the login and the registration and on the registration's success is Semantic/Success, the token of the personal info's verified mark, no longer Brand/Primary; the icon's shape, the buttons and the links stay as they were (6f59fc1)
* **ui:** the checkbox stands in the middle of its label's first line at any font scale: the line of 20 grows with the system's font and the box of 20 does not, so the box goes down by half the difference (3 at 1.3), and a smaller line goes down instead; a one-line label stands as it did before the label wrapped (9fcf621)
* **ui:** the chevron of the accordion is Text/Hint, its row is a button with a touch area of 44 (18d1d61)
* **ui:** the corner of a review photo that removes it is 28 and leaves the middle to the photo; the bin stands in the outer corner of its plate (c7c793f)
* **ui:** the cross of a primary tag is Text/Light Hint, the cross of every tag has a touch area of 44 (f1ae68a)
* **ui:** the cross of the filters title is Text/Hint (4c16ea7)
* **ui:** the cross of the in-app popup is Text/Secondary and has a label (5996263)
* **ui:** the dropdown stays off the system bars, a disabled toggle fades as one layer on Android, a long cart count grows away from the cart icon (3931d97)
* **ui:** the favorites card button says "Add to cart" by default and is drawn only with onProductAction; a null text takes it off, a text without a handler no longer draws a dead button (273fb47)
* **ui:** the feed of a message group: the date is over its messages again, not under: a row is one element, as the cell of an inverted list stacks its children from the bottom up (1783585)
* **ui:** the form of a review scrolls inside a scroll of the host on Android too (bc2c643)
* **ui:** the grid and the list of the products block have the paddings of 16 of the carousel (2713fe3)
* **ui:** the grid and the list of the products block keep their side paddings inside a list of the host (47e0575)
* **ui:** the header of the loyalty card keeps 20 between the logo and the balance (64ac04a)
* **ui:** the inactive bars of the dots are Semantic/Neutral Subtle (5dbc26d)
* **ui:** the input field's end icon is no stop of its own for a hardware keyboard and is off with its field, so the screen reader offers no action on an off field (d505d06)
* **ui:** the labels of the loyalty card are Regular, as in Wallet/Label (54f63f7)
* **ui:** the last card of an odd products grid keeps its column, an empty cell stands beside it instead of the card stretching across the row (9b51c4a)
* **ui:** the modal and alert bars have top corners of 24 and the alert's icons fade to 65 %; the drawer's back icon is Text/Secondary and its cross Text/Hint, as is the page title's cross (1e92b51)
* **ui:** the modal bar takes the dark palette in both schemes, and so does the kit inside it (6bd51e6)
* **ui:** the new review: Send review waits for the photos being picked; the menu and the photo viewer close with the screen, the product and the send, and do not open by themselves; another instance is the form anew. The reviews screen can be loaded again by its ref (28cc3c4)
* **ui:** the orders screen without a loader shows the Loader, not "no orders"; a loader given later makes the first load with the Loader and, when it fails, the error with Retry — only a list the host's loader answered stays through a reload and hides a reload's failure (3294213)
* **ui:** the orders screens as on the other platforms — the totals component is PersonalizationOrderTotalsView (PersonalizationOrderTotals is the data) with a value tone per row (success / warning / danger from the kit's Semantic, neutral by default), an emphasized title and the note in Text/Hint; the quantity badge comes from `quantityText` (was formatQuantity); an empty tab is a short hint text in the middle; the order screen's delivery is Text/Hint; a loader given to a shown screen that has not loaded with one loads at once; a kit button's label stays on one line and ends with an ellipsis when the button is narrowed, so three buttons fit the order screen's panel (c20f6c5)
* **ui:** the personal info after the review: a phone the customer did not change goes to save, onSaved and validatePhone as the host gave it, not as formatPhone shows it, and the raw one typed by hand is no change either; new data of the host are its raw values, so a formatPhone that comes later or shows otherwise re-formats an untouched phone only and keeps the edits; while a save goes the fields take no text, also one the keyboard commits after the tap, and the names have no autocorrection; onSaved, onError and the texts are the host's at the answer; Save with errors focuses the first field with one; a throwing onConfirmEmail does not break the screen, and the host's error text is shown but only its kind is logged; with the keyboard up, an error under the focused field and Confirm e-mail that comes while typing are scrolled above the pinned panel, as the content grows; the docs say that the same phone typed in another format stays as typed (32637ec)
* **ui:** the picture of a search suggestion is rounded by 12 (fc3c595)
* **ui:** the product card follows the master component: rounded image, the discount at the bottom left, the old price of 14/20 (8058c6f)
* **ui:** the product image is rounded by 12 on its own, as Image/Product photo (6394138)
* **ui:** the results and category screens have no padding above the title (c89c159)
* **ui:** the room under the keyboard is measured again on the screen root's layout while the keyboard is up and when the window changes, so a host that lifts the screen itself (KeyboardAvoidingView, its own inset) gets no hole and a rotation keeps no stale room; the place comes from measure against the keyboard's top on the screen, with no status bar's height, right with the bar hidden and in landscape; never more than the keyboard's height; a root that grows with its own padding is not measured again; a screen opened with the keyboard up takes Keyboard.metrics(), for the room and for the focused field; the docs say a keyboard changing its height without closing is not followed (65972fb)
* **ui:** the search results title has a padding of 8 at the bottom, the category one none (fe4c557)
* **ui:** the section title is 20/32 as in Title/Section (ad759f6)
* **ui:** the status bar of the photo viewer is light on Android too (33882b6)
* **ui:** the subscriptions screen asks check() only on its first showing and on a showing after a failed load, so unsaved changes outlive a screen on top (screenOpened still on each showing); a device the server does not know (check() rejects with the SDK's http 400, "Client not found") is all switches off with a working Save instead of the error; the Saved and save-error toasts show at the top, clear of Save and the warning (3bc06f7)
* **ui:** the subscriptions screen remembers the device id its check() was loaded for and, on a showing for another one or for none (deleteUserCredentials), asks check() again and drops the unsaved changes, so a screen kept in a stack or a tab no longer shows the former customer's switches (cbf0690)
* **ui:** the tail of a message mirrors from right to left (da7b0a2)
* **ui:** the text of the empty state is 18/28 (fe2eba0)
* **ui:** the toast's text has a line of 22, higher than the font, and the pill 14 above and below instead of 16: one line stays 50 high, as 16 + 18 + 16 of the mock-up, and Android no longer cuts the tails of g, p, y on the last line, of a toast of one line and of two, nor the ring of Å at the top (c512e72)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a native module brings a shop up on the native Android and iOS SDKs' new core and tells JavaScript its state, device id and session; nothing in the SDK's JavaScript uses it yet (8c8c082)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** a shop whose app names no stream runs as react-native on both platforms, as the contract has it — the native SDK starts it so, and the requests JavaScript still sends for it carry it, a registered shop and its push sent from JavaScript too; an app's own stream is kept, and without the native module the SDK sends what 4.x sent (8b03e27)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** on Android a tracking call settles once the native queue took the event, as on iOS: the module tracks through the bridges' tracking.queued of the Android SDK, pinned to its commit until v2.54.0, so an event the server refuses later no longer rejects it, and a tracking promise resolves with nothing on both platforms (cfebe5e)
* **sdk:** on iOS the notification history carries what it carries on Android — the module hands the answer's status and each message's channel, campaignId and statistics as Android's does, on the iOS SDK pinned to its revision until 3.41.0 — and the types say a message's fields are on both platforms and its statistics are booleans (5ba04f4)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** slider and agentSearch reach the native SDKs as their bridge-only raw sources — NamespaceArgs.sourceOf builds them with TrackingSource.fromWire on Android and TrackingSource(rawType:code:) on iOS, so an event's source, setSource and a purchase's recommendedBy go with slider and agent_search instead of being refused; the deprecated trackSource hands them to the native SDK and a start moves a stored one there, track sends them through the native tracking methods and trackPurchase through the native purchase (3679a3f)
* **sdk:** stories from the v3 feed behave as the web SDK's, drawn with the kit — media is decided by type, background_color paints a slide without media too with the kit scheme following it, text blocks default to the kit body size and read text_bold and text_italic, the header element shows its icon, title and subtitle and a tap sends click and opens its link, a button without a link only sends click, a story opens at the feed's start_position or where it was left in the session and its ring follows the feed's viewed and leaving it forward, view goes again on a restart of the first slide, the mute choice is kept on the device per shop and the button shows only for a video with sound, the share link is the slide's or the campaign's as is, and copying a promo code sends no click; the legacy feed keeps the kit's rules (c52edbe)
* **sdk:** stories v3 polls work as the web SDK's — an answer is kept on the device for 90 days under the shop, did, poll type, code, story and slide, read with the feed, written back to the feed element and to the device after a send, the feed's answer winning over it; a scale whose band asks a question asks it after the rate with a 5000-character comment sent as a second review of the same rate, then shows the band's success; answers and reviews carry source_type stories with the story and slide ids as strings instead of story_id and slide_id; the card shows what the web card shows in the kit's look, the scale coloured with the kit's Danger and Warning, placed at y_offset and lifted 16 above the slide's bottom; built-in texts follow the device language (f927be9)
* **sdk:** stories v3 requests carry the identity of the web SDK — the feed, the story by link and the events send shop_id, did, sid of the native session, segment as the device's A/B group (empty when unknown), stream (react-native when the shop names none) and testmode=true while the test mode of popups v3 is on; poll answers and reviews send the same without segment, and an event's story_id is a number when numeric and its slide_id a string (9fce785)
* **sdk:** the instance has flush, release and deleteUserCredentials of the contract: release stops it for good and every later call rejects with notInitialized, deleteUserCredentials forgets the customer in the native SDK and in what JavaScript still keeps — its device id and session, the stored identity, the source, the push token's date, the recent searches — and the push token goes to the next device id; without the native module JavaScript does the same itself (d530f2c)
* **sdk:** the namespaces are typed for apps — sdk.products, sdk.search and the rest with the contract's models, the earlier methods marked deprecated with their replacements — and notifications.setPushToken reports the provider the token was registered with (b0f1077)
* **sdk:** the namespaces' models are the contract's — a field the contract always fills is typed without null in stories, sliders, loyalty, reviews, the search agent and the product counters, clientId of the purchase prediction is a string, an order's sums are strings and its line's product an OrderProduct whose fields may be null, Query, ColorFilter, SizeFilter and ProductCounterTriggers are named, loyalty's currentTime is HH:MM, and on both platforms stories.get gives null for the style a block does not set and the search agent an empty reason for a product without one (bdf1ff4)
* **sdk:** the native module calls every namespace of the native SDKs (Android 2.53.0, iOS 3.40.0) through typed methods and hands their models to JavaScript as maps with the contract's field names; nothing in the SDK's JavaScript uses them yet (ef80133)
* **sdk:** the native module flushes, releases and forgets a shop's customer on the native SDKs — flush, releaseShop and deleteUserCredentials take the shop and settle as the native methods do, and a released shop is no longer told to JavaScript; nothing in the SDK's JavaScript uses them yet (8fa9e55)
* **sdk:** the native module starts a shop through the native SDKs' bridge entry (Android 2.52.0, iOS 3.39.0) and hands over the A/B group JavaScript kept; the stored group follows the native one (6353277)
* **sdk:** the package is 5.0.0-0, so the merge's patch bump publishes 5.0.0 (401f444)
* **sdk:** the package is 5.1.0-0, so the merge's patch bump publishes 5.1.0 (81c0ef2)
* **sdk:** the pushes match the contract — PushEvent is also the type of an event, delivered, opened, clicked or closed, PersonaClick.handlePush resolves with the shop the push went to or null and tracks nothing for a push without id and type, notifications.setPushToken takes hms on Android and refuses apns there as hms on iOS, and notifications.getHistory resolves with NotificationHistory, the server's status and the messages, an empty text of a message null on both platforms (bb55427)
* **sdk:** the rest of the contract closes in the bridge — notifications.setCallbacks and PersonaClick.setPushCallbacks hear each push the SDK handles as PushPayload once its event was accepted, once per event of a message, and onToken the tokens its own registration gets; getPushToken also knows the token the native SDK kept from an earlier start, read with the shop's snapshot; PersonaClick.setLogHandler hands the app the native SDKs' log messages as SdkLogMessage through the module's PersonaClickLog event; sendAdvertisingId reaches the native config; slider and agentSearch go to the module, which refuses them in NamespaceArgs.sourceOf until the native SDKs have them; an agent message without an id keeps a null one and a loyalty level without a code is none; Product, ProductCategory and ProductsListResponse are the contract's and 4.x's take the Legacy names; popupPresentationDelegate and the deprecated initPush are declared; the console log of requests comes only with debug and never carries the request's data, the push token or the /init answer (b4fa4a3)
* **sdk:** the root is the contract's — PersonaClick.instance and PersonaClick.register beside the released getInstance and registerShops, a lookup the app gets wrong throws a PersonaClickError of type unknownShop or ambiguousShop that the released UnknownShopIdError and AmbiguousShopError extend, initialize of a live shop returns it and keeps its configuration, the instance has shopId, deviceId and sessionId null while there is none, state and onStateChange, and PersonaClickConfig takes logLevel with debug as its deprecated form, deviceId, sendAdvertisingId, enableAutoPopupPresentation, needReInitialization and storageKey for the native SDK (777c2ea)
* **sdk:** tracking.purchase takes the contract's PurchaseTrackingRequest — the order and its PurchaseItem lines without quantity, the attribution as the call's source — and hands the native SDK, or the request sent from JavaScript, only the contract's fields with a warning about the others, while the deprecated trackPurchase takes 4.x's request as LegacyPurchaseTrackingRequest and sends it whole as before (8e0903e)
* **sdk:** TrackingSourceType has slider and agentSearch, as the contract has them — without the native module they are sent, with it an event or setSource with one is refused with invalidArgument before the module, since the native SDKs' TrackingSourceType has neither yet, and the earlier track with such a recommended_by goes through the native queue as it is (cd7011e)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **sdk:** with the native module a shop runs on the native SDK: its init, device id and session come from it, and tracking goes through its queue on disk — the contract's tracking namespace and the earlier track methods alike (bcb1e61)
* **sdk:** with the native module every namespace of the contract is sdk.<namespace>.<method> on the native SDK, tracking calls the native tracking methods instead of building its events, and the earlier methods delegate to the namespaces with the results they gave (a597a60)
* **sdk:** with the native module the push events and the token go to the native SDK — the events through the shop's queue once per message, with the A/B group and no session, the token by the week's rule with platform and push_provider as the platform has them — and a push of a shop not started in the process through its native push handling on Android; receiving stays in JavaScript and now installs its handlers before the permission and the token, tracks a dismissal as closed and a tap also when the app's callback takes it, keeps the push's own data in the notification it draws, reads src of a direct APNs push, and sets a background handler as the SDK is imported (08a1af6)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui): fillCode(code) of the login and the registration screens for a code the host got itself (SMS Retriever, User Consent:** on the code step it is input, the digits into the cells and a whole code checked at once; nothing on another step, while the code is checked or after ok, and the same code again is not checked again (454cc0b)
* **ui): the login and the registration take codeLength, the digits of the code (6 by default, as before:** as many cells in the code field, Confirm on and the check sent once all are typed, fillCode takes as many; not a number or less than 1 is 6, a fraction goes down (baa1067)
* **ui:** a product card takes a heart in the corner of its image, the lists, the recommender block and the results screens the ids of the favorite products; without onFavoriteChange nothing changes (b0dcadb)
* **ui:** an icon-only button is a square — LG 48, MD 40, SM 32 with the icon in the middle (f873729)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** deleteUserCredentials wipes the shop's favorites with their removal marks, as the kit's search history; an open favorites screen goes to its empty state and a block answer of the former customer is dropped (486ac26)
* **ui:** design system tokens and base components (525e59d)
* **ui:** dots as bars, the product gallery and the photo viewer use them (00b5921)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** favorites on the device — PersonalizationFavorites.of(sdk) sends wish / remove_wish and keeps removal marks, PersonalizationFavoritesScreen merges the optional favorites block and reports the screen code "favorites" (3a6e3c9)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** login and registration by an SMS code: the kit's code field PersonalizationCodeField, the screens PersonalizationLoginScreen and PersonalizationRegistrationScreen, the codes from the host's PersonalizationAuthSource with the answers PersonalizationAuthResult (04cd187)
* **ui:** messages screens: PersonalizationMessagesScreen — the groups of what the shop has sent, with the unread and "Mark all as read" — and PersonalizationMessageGroupScreen — a group's feed by date, opened at the newest, older pages over it; the data come from the host's loadGroups and loadMessages(page); PersonalizationMessage takes an optional onPress (e651136)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** PersonalizationAccountScreen — the account main screen of the kit: the host's profile (initials from the name, the pencil with onEdit) and loyalty card ("bonuses", "LEVEL", loyaltyCardProps for fine-tuning), the menu Orders, Favorites, Messages, Reviews, Subscriptions, Log out — an item only with its handler, badges above zero, no arrow on Log out, which only calls onLogout; the screen code "account" (4fb19b5)
* **ui:** PersonalizationCartBar — the total of the cart (cb838c9)
* **ui:** PersonalizationCartItem — a product of the cart; a number field hands over the typed value when the typing ends (213b935)
* **ui:** PersonalizationCategoryCard (421096b)
* **ui:** PersonalizationDrawer — a full-screen menu of categories (367a600)
* **ui:** PersonalizationDropdown — a single choice menu under its anchor (f07822e)
* **ui:** PersonalizationFieldLabel and PersonalizationFieldMessage; the input field takes a label, a message and the error look, the number and password types, and draws its icons as designed — the magnifier Text/Secondary, the cross and the arrow Text/Hint (99ffb29)
* **ui:** PersonalizationHeader, PersonalizationProgressBar, PersonalizationState and PersonalizationMenuItem; a button is a button to the screen reader and takes its label (1ac0410)
* **ui:** PersonalizationHeartBadge, PersonalizationRatingFull and PersonalizationReviewStars (b1bf5e6)
* **ui:** PersonalizationMessage — an incoming message (1206b9c)
* **ui:** PersonalizationMessageGroup (bda5251)
* **ui:** PersonalizationOrderCard (0892ff8)
* **ui:** PersonalizationOrderProduct (e2f8077)
* **ui:** PersonalizationOrdersScreen and PersonalizationOrderScreen — the account's orders from the host: the list loads them through loadOrders on each showing (the loaded list stays while it reloads and when a reload fails, onError), Current / Finished tabs by `finished` on a full-width button group (Finished when there are no current ones), the kit's order cards, State with "Place an order" when there are none; the order screen with its head, products, the new PersonalizationOrderTotals block and a pinned Repeat / Return / Cancel bar, each button only with its handler; screen codes "orders" and "order" (8edb38b)
* **ui:** PersonalizationPageTitle, PersonalizationSectionTitle, PersonalizationMessageDate, PersonalizationModalBar and PersonalizationAlertBar; the typings are checked to declare what the kit exports (a955e88)
* **ui:** PersonalizationProductGallery — the pictures of a product (7043b3e)
* **ui:** PersonalizationProductReview (34a6294)
* **ui:** PersonalizationProfileCard (e669858)
* **ui:** PersonalizationProfileEditScreen, the customer's personal info: the avatar of 80 with the initials of the first and the last name, First name (required), Last name, Phone (may be empty; a non-empty one is checked by validatePhone of the host), E-mail (optional, x@y.z) as fields MD with labels 16 apart, Confirm e-mail with onConfirmEmail of the host, and Save pinned in a panel of 80; no password, as the kit signs in by an SMS code. The data are the host's profile with phoneVerified and emailVerified, a filled check rosette in Semantic/Success at the end of a verified value while it is unchanged; Save is on with a change only, checks the fields, then save(form) of the host once, with the fields off: ok is the toast Changes saved and the new baseline, error the toast of its message or the kit's text; an answer after the screen is gone or after new data of the host is not read; new values of the host replace the fields. PersonalizationProfileSaveResult ok and error(message?); the popups code profile. The input field takes iconEnd, iconEndColor and iconEndLabel, an icon at the end of an input (322801a)
* **ui:** PersonalizationRadioGroup — a list of radios with a single choice, and its gallery entry (ec6a41e)
* **ui:** PersonalizationRatingBars (1ab0b80)
* **ui:** PersonalizationRatingSummary (fa66b61)
* **ui:** PersonalizationReviewedProduct (c573b9a)
* **ui:** PersonalizationReviewPhotos (7d7078d)
* **ui:** PersonalizationReviewPhotoViewer — the photos of a review full screen (da6396e)
* **ui:** PersonalizationStatus and PersonalizationAvatar (7cf85df)
* **ui:** PersonalizationSubscriptionsScreen — check() on each showing, toggles of the service, promo and other messages mapped to the API's flags, Save sends only the changed flags with the host's rows, Unsubscribe from all as an action, the kit's alert bar when the last service channel goes off, the screen code "subscriptions" (0505296)
* **ui:** PersonalizationToggle, PersonalizationRadio and PersonalizationRadioWithLabel (20f98cf)
* **ui:** PersonalizationUserReview (dc2a78a)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the action of the cart bar can be disabled (87446e8)
* **ui:** the avatar takes info, success, warning and danger grounds (580755e)
* **ui:** the badge takes primary, secondary, success and info, the button group text segments and the secondary view, the checkbox with a label the SM size; a disabled check mark is Text/Light Hint and the rating star Warning Subtle or Neutral Subtle (0fdac17)
* **ui:** the check-shield icon of the popup's icon view, shown in the gallery (07cc757)
* **ui:** the dots can stand on dark (9aba3f1)
* **ui:** the favorites' empty state shows the kit's outline heart, as in the mock-up, and the screen's title scrolls with the grid, as on the category and search screens (07b05ef)
* **ui:** the heart badge takes the LG size of 32 (3651ac2)
* **ui:** the icon view of the in-app popup draws check-shield when the host gives no icon (4ae842b)
* **ui:** the icons of the kit's base components join the set, as drawn in their own boxes (5136584)
* **ui:** the input field takes the host's keyboard, autofill, capitals, autocorrection and return key, and tells the host when it gets the focus (a6e4e2c)
* **ui:** the instant search field can take the focus as it appears (autoFocus) (7d52d6e)
* **ui:** the kit's tokens follow the updated design — the semantic heavy and subtle steps, success, the neutral ramps, the brand steps, the survey ground, the disabled opacity and the Medium weight; a light text field is white and a dark Neutral Subtle is #333333 (457da1c)
* **ui:** the reviews of the account: PersonalizationReviewsScreen — what the customer has left, by pages, with the row of the products that wait for a review; PersonalizationNewReviewScreen — the form of a review with a draft per product, Previous and Next, photos when the host can add them; a user review can show its state (5a65d6a)
* **ui:** the text input field can take many lines (ccf2558)
* **ui:** the title of a category takes an arrow to its subcategories; the category screen hands it to the host (52fd142)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### Performance Improvements

* **sdk:** a v3 stories feed reuses the did it was loaded with instead of queueing for it again, and reads the saved poll answers and the mute choice at once (625e88c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 5.1.1 (2026-12-15)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **events:** each SdkEvents subscription is its own, so unsubscribing one leaves another with the same callback (dfc27a8)
* **games:** a game that replaces a game is drawn as a new page in the same modal — on iOS the new modal did not come up while the old one was leaving (6bddc71)
* **games:** cancel pending opens on close and host removal (c0f9fa9)
* **games:** revalidate replacement after close callbacks (53615fb)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **popups:** "Copy" of a banner of a group shows its toast — the layer of <SdkPopupOverlay> keeps a toast at its root for the banners on the app's screen, which have no root over the screen of their own (0197a41)
* **popups:** a banner group of the priority rotation draws each banner as its own view, so the banner that takes the place of another one sends its show and counts its frequency, and the form of the previous one does not move over to it (ae59150)
* **popups:** a banner of a group stops checking whether it is on the screen once it is seen — the check ran every second for as long as the group stayed (2678a34)
* **popups:** a carousel of banners keeps its page when its width changes (a rotation) — the scroll offset follows the new width (7958bf3)
* **popups:** a popup of a trigger whose promo code and images came after the app left its screen, went to the background, dropped it from the list or switched the popups or their automatic presentation off is not shown, sends no show and spends no frequency; a popup of every screen is checked for the screen opened meanwhile (eb8da45)
* **popups:** a popup or a banner closed before it was shown — a countdown that ended on a page of a carousel nobody looked at, or at once — sends no close, as it sent no show (4b7a7ed)
* **popups:** a popup the new list sends unchanged stays the same object, and a banner group keeps the banner whose key and design are the same, so a list refresh no longer prepares the group's banners anew — the wheel keeps its prize and promo code, the form-first wheel remembers the sent form and sends no second prize (9a1939a)
* **popups:** the layer draws the record of the engine itself, not a copy — a popup drawn anew (a toast moving into a modal) keeps the wheel's prize and its promo_code set after the show (6ec36a1)
* **popups:** the popups and banners of one promo code list prepared at once wait for one promo_codes/fetch instead of sending one each (17e58a1)
* **popups:** while a game of the SDK holds the screen — it opens, is open or its modal is still leaving — the popups v3 of triggers and the manual ones wait without show and come up after it if they still fit (the same screen, the foreground, the list, frequency and limits), and the old in-app popups wait too; the game of a popup's button comes up at once in the popup's modal, the popup closes with close only once the game is on the screen and follows its fallback link if the game does not come up, its empty modal stays under the game until the game is gone, so iOS no longer loses a modal over the game's one and keeps the slot taken; an opening gives up after 15 s without the SDK's did (3f65328)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** a back swipe on the first v3 story closes the viewer as the web SDK does, and so does one over stories with nothing to show, which are marked viewed; a valid background opacity of a v3 text block replaces the alpha of an #RRGGBBAA or rgba() colour, which keeps its own alpha without one; a link to a story with nothing to show passes it on (08ee2f1)
* **sdk:** a call made right after deleteUserCredentials waits until the wipe is over on both platforms — Android starts its wipe after the native call returns, so a tracking event accepted meanwhile was wiped with the forgotten customer, where iOS's tracking line keeps it for the next one; JavaScript now hands the calls made after the wipe to the native module once it settled, and a failed wipe holds back nothing (f32c632)
* **sdk:** a forward swipe on the last v3 story marks it viewed and closes the viewer, and a vertical swipe longer than 100 up or down closes a v3 viewer, as the web SDK does; the legacy feed keeps its edges and its swipe down (4159eeb)
* **sdk:** a horizontal swipe in a v3 stories viewer counts only by its length past 100, as the web SDK's swipeLength, so a short fast flick neither changes the story nor closes the viewer at the first or last one; the legacy feed keeps 60 and the fling (3d7cf6d)
* **sdk:** a native deleteUserCredentials that fails no longer leaves the shop's JavaScript calls waiting — the device id, the session and the queue's state taken before the wipe come back, unless the native SDK told another device id meanwhile, and the calls made while it ran go with the customer they had (90b82bc)
* **sdk:** a push's code and type are strings wherever the SDK reads them — PushPayloadParser.typeAndCode writes a number as one, as the iOS parser does, and reads an id sent as { id } — and the default tap handling reads the push's event as it came, an APNs object or an FCM JSON string, and takes a direct APNs push without a message id as its own push, by its src, instead of the first push kept (c7c4119)
* **sdk:** a registered shop's push is drawn at once — its delivered event goes as it comes and is not waited for before the notification, opened follows delivered, and the headless task waits for the two at most ten seconds, so a request that hangs neither delays the push nor holds the task (e6dc838)
* **sdk:** a server popup of the native SDK is shown as it comes, since Android 2.55.0 and iOS 3.41.0 hand it over once its delay passed, so it no longer waits its delay twice; a popup this JavaScript gets itself, without the native module, still waits it (3ce8f0f)
* **sdk:** a server popup the native module held reaches its own shop — JavaScript keeps one subscription for every shop's popups and hands each to the listeners of its shop, and a popup no listener of its shop hears yet, the native replay to the first shop's listener among them, waits up to a minute for that shop's instance instead of being dropped; a released shop's held popups go (ec7155d)
* **sdk:** a shop registered without an instance sends the push events JavaScript sends for it to its apiDomain — PersonaClick.register hands the shop's hosts to the requests at once, as its instance will, and leaves a live instance its own (c86f97d)
* **sdk:** a skipped v3 stories slide is passed forward with its segment filled and stepped over backward without a new view, a start on it moves to the next shown slide, a story with nothing to show is passed and marked viewed while it stays in the bar, the viewer that has nothing to show closes without an empty screen, and back on the first slide of the first v3 story closes the viewer as the web SDK does; the legacy feed keeps its restart (b0a990a)
* **sdk:** a stories poll counts as answered exactly as hasAnswer of the web SDK — any non-empty option_ids, a non-empty text string or a rate that is a number — a saved answer that cannot be read is removed as an expired one is, and tests pin the order: a fresh feed's answer, then one sent in this process, then the saved record (645047c)
* **sdk:** a v3 product slide shows only its own buttons, without the kit's product button, and a v3 slide whose type is neither image nor video and that has no product is skipped without a view, as the web SDK does; the legacy feed keeps both (ce42e78)
* **sdk:** a v3 stories text block whose background opacity is the number 0 or false paints its colour opaque, as calculateOpacity of the web SDK takes any falsy opacity for none; only the strings 0 and 0% make it transparent (d50dabc)
* **sdk:** a vertical swipe closes a v3 stories viewer only by its length, past 100 up or down, as the web SDK does; a short fast flick no longer closes it, and the legacy feed keeps its rule (cdd3ca7)
* **sdk:** every promise of the Android module settles whatever its native call throws — the body of each method with a promise rejects with invalidArgument on any exception, as iOS does for an unexpected error, and a result the maps cannot hand over rejects with decoding — so the shop's start and the calls that wait for it can no longer hang (2d094c3)
* **sdk:** flush and deleteUserCredentials keep the order of the tracking calls around them — on iOS both run on the shop's tracking line, as Android's queue orders them, so a flush sends the events sent before it and a wipe takes them while the events sent after it wait for the next customer, and JavaScript hands both to the native module one step after the start, as a namespace's call, so a call made after them no longer overtakes them (8351d64)
* **sdk:** flush resolves with nothing on both platforms: Android's module answered null (cf349fb)
* **sdk:** getProbabilityToPurchase asks API v3 on the account host and reads the prediction from payload: the old path answers 503 (c1350f4)
* **sdk:** on Android the popups held while JavaScript could not hear them go to it in the order they came (703c772)
* **sdk:** on iOS a shop's tracking events reach its queue in the order JavaScript sent them: each waits on the shop's line for the one before it to be accepted or refused instead of starting in a task of its own, the banners, popupShown, the raw queue event and setSource with them; a refused event holds back none, and releaseShop drops the shop's line (4173090)
* **sdk:** paging a v3 stories viewer keeps 60 or a fast flick, as the platforms' pagers do; only the closing swipes — back on the first story and forward on the last — need a length past 100, as the web SDK (8147c35)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **sdk:** recommend, search and tracking send the device's A/B segment, as Android, iOS and the JS SDK do; a recommender block under an A/B test no longer answers an error (f6c1954)
* **sdk:** review() without a channel sends the channel of the app's platform — android_app on Android, ios_app on iOS — where 4.x read the stream and sent ios_app for any stream but android, the default react-native too (ee8700f)
* **sdk:** Segment.type is a string on both platforms, empty when the server gives a segment none, as Android 2.55.0 and iOS 3.41.0 have it, and the module's maps take the native models whose agent message id may be null and whose agent product reason is never null (7cd7d3e)
* **sdk:** stories.get hands over a slide's and a text block's style the block does not set as "", as the contract and both native SDKs have it, in place of null (d659a31)
* **sdk:** text blocks of a stories slide start under the measured top of its body, so they no longer sit under the header row of a v3 slide (dc6e89a)
* **sdk:** the account's host by default is built from the API's address — the API's host with app. for api. — in place of the literal app.personaclick.ru, for the purchase prediction and for popups v3 alike, so the mirror's build, whose rules rewrite the API's address whole but would turn the literal into a host that does not exist, gets its own account host; the tests that pin the default host build it the same way (a51c7b6)
* **sdk:** the background opacity of a v3 stories text block is read as calculateOpacity of the web SDK — a number is a percent with or without %, so 0.5 is half a percent — and a colour with no opacity, or one out of 0–100, is painted opaque; the legacy feed keeps its fractions (a5f7b3a)
* **sdk:** the built-in texts of a stories poll are the web SDK's three English constants — Answer again, the send error and Send — replaced by the host's texts, the element's labels and, on a submit button, submit_label; the device and iOS preferred languages are no longer read for them (a8cac46)
* **sdk:** the built-in texts of a stories poll follow the language the user chose on an iOS device, not the app locale Intl reports, so an app without a Russian localization shows them in Russian on a Russian system; Android keeps the device locale (3eaf804)
* **sdk:** the colour of a v3 stories slide and the fills of a poll card are read by one parser — #RGB, #RRGGBB, #RRGGBBAA, rgb() and rgba() — and a slide painted by its background_color takes the kit scheme whose text contrasts more with it by WCAG, a translucent colour laid over the black of the viewer (d9c8740)
* **sdk:** the deprecated trackEvent sends what 4.0.26 sent — built as 4.x built it and handed to the native queue's raw push/custom entry, so a value or time with a fraction or past 32 bits is no longer refused — and tracking.custom takes time and value as whole 32-bit numbers on Android, iOS and without the native module alike, the range Android's native custom holds (3c663bb)
* **sdk:** the deprecated trackSource stores what 4.x stored — with the native module a source it takes goes there with the code as a string and replaces one kept 4.x's way, and a source the native SDKs do not take yet, slider, agent_search, an unknown type or an empty code, is stored in 4.x's keys instead of being dropped and moves to the native SDK at a later start once it takes it, within its 48 hours; what stays different is in Migrating to 5.0 (f876a21)
* **sdk:** the earlier data methods behave as in 4.0.26 with the native module too — they send their own requests from JavaScript with the parameters they are given and resolve with the server's answer and its errors as before, only the device id, the session and the A/B group are the native SDK's — pinned by a parity test against 4.0.26's requests and results; apiDomain and appDomain reach the JavaScript requests too (c670894)
* **sdk:** the header of a stories slide is drawn over the poll cards, its progress, close and share stay tappable when a card goes under them and its empty parts let taps through; a card keeps 16 from the sides and its bottom 16 above the sound button and products row when they show, else above the safe area (87767ca)
* **sdk:** the header row of a v3 stories slide takes the kit's SM Emphasized title and XS subtitle beside its 40 icon with a gap of 12, the same on all platforms (bcf32cc)
* **sdk:** the iOS module compiles on the old architecture without the codegen spec — PersonaClickNative.mm takes the spec, its conformance and getTurboModule only where the new architecture is on or the spec was generated, and is a plain event emitter otherwise, so the SDK runs in JavaScript there as the README says (cdce601)
* **sdk:** the popups of the native SDK's answers are shown by JavaScript as 4.0 showed its own — the native SDK draws none and hands each one over as the server sent it, so <SdkPopupOverlay> shows it, or the app's popupPresentationDelegate gets it, and it is reported shown through the native tracking; one that comes while JavaScript cannot hear it waits a minute for it (c8dd65a)
* **sdk:** the prediction's client_id is typed as the number API v3 sends (e7a6bfd)
* **sdk:** the push token 4.x kept in AsyncStorage goes to the native SDK on its start, unless the native SDK has it already — the app's push registration finds the kept token and sends nothing, so without this the native SDK never knew the shop's token, neither for getPushToken nor for its weekly resend (f122b69)
* **sdk:** the same answer gives the same models on Android and iOS — profile.get has an empty map for no custom properties, the server's [] too, profile.getOrders and its lines' products have null where a released model kept "" or 0 for none and taxFree false, a history message's campaignId is null for none and its statistics false, iOS reads an order product's discount as Android does and keeps its sales rate's shortest form — and the deprecated trackPurchase sends an attribution the two native purchases take differently, web_push_digest among them, as 4.0.26 sent it, through the native queue on both (e593b56)
* **sdk:** the SDK's Notifee background handler no longer replaces the app's — Notifee keeps one, so the SDK wraps notifee.onBackgroundEvent as it is imported and a handler the app sets afterwards runs beside the SDK's: both hear every event, the event's result is the app's, and the SDK's handling of its own notifications still runs when the app's fails (ddbbb91)
* **sdk:** the sound button of a v3 stories video shows once the video loads and has an audio track or the player cannot tell — an empty track list on iOS, built from the audio selection group, is not taken as silence — and is hidden only when Android confirms none; volume up unmutes only the open viewer, the button's choice alone is kept per shop, and v3 keeps its sound apart from the legacy viewers also without a shop (78e08f7)
* **sdk:** the typings of the v3 stories viewer carry its v3, positions, onSlideRestart, onStoryLeave and onHeaderPress props and the header element, and the gate test checks that each v3 prop of the viewer is typed and dropped by the kit (2f888d1)
* **sdk:** track() keeps its place among the tracking calls made around it — every call of the native module takes its turn when the app makes it and is handed over once the calls before it were, so a track whose fields are still being built holds the tracking.*, setSource and namespace calls made after it instead of being overtaken by them, and a call that fails holds back none (1ab9424)
* **sdk:** tracking in the story viewer no longer gets in the way of a tap: a product tap no longer throws a TypeError before its link opens, and a failed click or view no longer leaves an unhandled rejection (5ac1291)
* **stories:** a font of the project that the app registers later is found on the next showing (38337a5)
* **stories:** a widget's answer that comes after the visitor left its slide makes no goto_slide_id transition from the slide on the screen — the answer keeps the slide of the render it was given in (53e84fd)
* **stories:** posterWatch and setStoryState are declared before the render reads them — the media timeout of a slide under the poster watch and the dependencies of the stories' handle read them in their temporal dead zone (undefined once the build turns const into var) (c14f2a5)
* **stories:** the answers of the slide's widgets are kept on the device as the polls' and the web SDK's — 90 days under the shop, did, story and uniqid, read with the feed, written after an accepted answer and the previous one of a 409, the feed's answer winning and a saved one whose options are all gone dropped (5c83253)
* **stories:** the bar's cover videos pause while the bar itself is out of the window (27de49c)
* **stories:** the previous answer of a widget that a 409 returns brings its widget_score to the campaign as a new answer does, as in the web SDK, without widget_answer (2ef06a9)
* **stories:** the saved folder that comes after the visitor opened a story, or tapped the folder again, does not replace what is open (a8646aa)
* **ui:** a hidden keyboard ends the typing of a number field (69d1741)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** dots are bars by default, the carousel block has paddings of 16 and its cards scroll to its edges (ee9616f)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** the active list segment of the title's switch is the plain list icon (83c89fc)
* **ui:** the border of an order card takes its place, the paddings count from it (43b42c6)
* **ui:** the catalog spaces its parts by 16 and shows nothing found as the state with the magnifier (a5206ca)
* **ui:** the category title follows Figma: angle back, a title of 20/32, the view switch in the results row, hint crosses on the tags (9a77826)
* **ui:** the chevron of the accordion is Text/Hint, its row is a button with a touch area of 44 (18d1d61)
* **ui:** the corner of a review photo that removes it is 28 and leaves the middle to the photo; the bin stands in the outer corner of its plate (c7c793f)
* **ui:** the cross of a primary tag is Text/Light Hint, the cross of every tag has a touch area of 44 (f1ae68a)
* **ui:** the cross of the filters title is Text/Hint (4c16ea7)
* **ui:** the cross of the in-app popup is Text/Secondary and has a label (5996263)
* **ui:** the dropdown stays off the system bars, a disabled toggle fades as one layer on Android, a long cart count grows away from the cart icon (3931d97)
* **ui:** the grid and the list of the products block have the paddings of 16 of the carousel (2713fe3)
* **ui:** the grid and the list of the products block keep their side paddings inside a list of the host (47e0575)
* **ui:** the header of the loyalty card keeps 20 between the logo and the balance (64ac04a)
* **ui:** the inactive bars of the dots are Semantic/Neutral Subtle (5dbc26d)
* **ui:** the labels of the loyalty card are Regular, as in Wallet/Label (54f63f7)
* **ui:** the modal and alert bars have top corners of 24 and the alert's icons fade to 65 %; the drawer's back icon is Text/Secondary and its cross Text/Hint, as is the page title's cross (1e92b51)
* **ui:** the modal bar takes the dark palette in both schemes, and so does the kit inside it (6bd51e6)
* **ui:** the picture of a search suggestion is rounded by 12 (fc3c595)
* **ui:** the product card follows the master component: rounded image, the discount at the bottom left, the old price of 14/20 (8058c6f)
* **ui:** the product image is rounded by 12 on its own, as Image/Product photo (6394138)
* **ui:** the results and category screens have no padding above the title (c89c159)
* **ui:** the search results title has a padding of 8 at the bottom, the category one none (fe4c557)
* **ui:** the section title is 20/32 as in Title/Section (ad759f6)
* **ui:** the status bar of the photo viewer is light on Android too (33882b6)
* **ui:** the tail of a message mirrors from right to left (da7b0a2)
* **ui:** the text of the empty state is 18/28 (fe2eba0)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a native module brings a shop up on the native Android and iOS SDKs' new core and tells JavaScript its state, device id and session; nothing in the SDK's JavaScript uses it yet (8c8c082)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** a shop whose app names no stream runs as react-native on both platforms, as the contract has it — the native SDK starts it so, and the requests JavaScript still sends for it carry it, a registered shop and its push sent from JavaScript too; an app's own stream is kept, and without the native module the SDK sends what 4.x sent (8b03e27)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** on Android a tracking call settles once the native queue took the event, as on iOS: the module tracks through the bridges' tracking.queued of the Android SDK, pinned to its commit until v2.54.0, so an event the server refuses later no longer rejects it, and a tracking promise resolves with nothing on both platforms (cfebe5e)
* **sdk:** on iOS the notification history carries what it carries on Android — the module hands the answer's status and each message's channel, campaignId and statistics as Android's does, on the iOS SDK pinned to its revision until 3.41.0 — and the types say a message's fields are on both platforms and its statistics are booleans (5ba04f4)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** slider and agentSearch reach the native SDKs as their bridge-only raw sources — NamespaceArgs.sourceOf builds them with TrackingSource.fromWire on Android and TrackingSource(rawType:code:) on iOS, so an event's source, setSource and a purchase's recommendedBy go with slider and agent_search instead of being refused; the deprecated trackSource hands them to the native SDK and a start moves a stored one there, track sends them through the native tracking methods and trackPurchase through the native purchase (3679a3f)
* **sdk:** stories from the v3 feed behave as the web SDK's, drawn with the kit — media is decided by type, background_color paints a slide without media too with the kit scheme following it, text blocks default to the kit body size and read text_bold and text_italic, the header element shows its icon, title and subtitle and a tap sends click and opens its link, a button without a link only sends click, a story opens at the feed's start_position or where it was left in the session and its ring follows the feed's viewed and leaving it forward, view goes again on a restart of the first slide, the mute choice is kept on the device per shop and the button shows only for a video with sound, the share link is the slide's or the campaign's as is, and copying a promo code sends no click; the legacy feed keeps the kit's rules (c52edbe)
* **sdk:** stories v3 polls work as the web SDK's — an answer is kept on the device for 90 days under the shop, did, poll type, code, story and slide, read with the feed, written back to the feed element and to the device after a send, the feed's answer winning over it; a scale whose band asks a question asks it after the rate with a 5000-character comment sent as a second review of the same rate, then shows the band's success; answers and reviews carry source_type stories with the story and slide ids as strings instead of story_id and slide_id; the card shows what the web card shows in the kit's look, the scale coloured with the kit's Danger and Warning, placed at y_offset and lifted 16 above the slide's bottom; built-in texts follow the device language (f927be9)
* **sdk:** stories v3 requests carry the identity of the web SDK — the feed, the story by link and the events send shop_id, did, sid of the native session, segment as the device's A/B group (empty when unknown), stream (react-native when the shop names none) and testmode=true while the test mode of popups v3 is on; poll answers and reviews send the same without segment, and an event's story_id is a number when numeric and its slide_id a string (9fce785)
* **sdk:** the instance has flush, release and deleteUserCredentials of the contract: release stops it for good and every later call rejects with notInitialized, deleteUserCredentials forgets the customer in the native SDK and in what JavaScript still keeps — its device id and session, the stored identity, the source, the push token's date, the recent searches — and the push token goes to the next device id; without the native module JavaScript does the same itself (d530f2c)
* **sdk:** the namespaces are typed for apps — sdk.products, sdk.search and the rest with the contract's models, the earlier methods marked deprecated with their replacements — and notifications.setPushToken reports the provider the token was registered with (b0f1077)
* **sdk:** the namespaces' models are the contract's — a field the contract always fills is typed without null in stories, sliders, loyalty, reviews, the search agent and the product counters, clientId of the purchase prediction is a string, an order's sums are strings and its line's product an OrderProduct whose fields may be null, Query, ColorFilter, SizeFilter and ProductCounterTriggers are named, loyalty's currentTime is HH:MM, and on both platforms stories.get gives null for the style a block does not set and the search agent an empty reason for a product without one (bdf1ff4)
* **sdk:** the native module calls every namespace of the native SDKs (Android 2.53.0, iOS 3.40.0) through typed methods and hands their models to JavaScript as maps with the contract's field names; nothing in the SDK's JavaScript uses them yet (ef80133)
* **sdk:** the native module flushes, releases and forgets a shop's customer on the native SDKs — flush, releaseShop and deleteUserCredentials take the shop and settle as the native methods do, and a released shop is no longer told to JavaScript; nothing in the SDK's JavaScript uses them yet (8fa9e55)
* **sdk:** the native module starts a shop through the native SDKs' bridge entry (Android 2.52.0, iOS 3.39.0) and hands over the A/B group JavaScript kept; the stored group follows the native one (6353277)
* **sdk:** the package is 5.0.0-0, so the merge's patch bump publishes 5.0.0 (401f444)
* **sdk:** the package is 5.1.0-0, so the merge's patch bump publishes 5.1.0 (81c0ef2)
* **sdk:** the pushes match the contract — PushEvent is also the type of an event, delivered, opened, clicked or closed, PersonaClick.handlePush resolves with the shop the push went to or null and tracks nothing for a push without id and type, notifications.setPushToken takes hms on Android and refuses apns there as hms on iOS, and notifications.getHistory resolves with NotificationHistory, the server's status and the messages, an empty text of a message null on both platforms (bb55427)
* **sdk:** the rest of the contract closes in the bridge — notifications.setCallbacks and PersonaClick.setPushCallbacks hear each push the SDK handles as PushPayload once its event was accepted, once per event of a message, and onToken the tokens its own registration gets; getPushToken also knows the token the native SDK kept from an earlier start, read with the shop's snapshot; PersonaClick.setLogHandler hands the app the native SDKs' log messages as SdkLogMessage through the module's PersonaClickLog event; sendAdvertisingId reaches the native config; slider and agentSearch go to the module, which refuses them in NamespaceArgs.sourceOf until the native SDKs have them; an agent message without an id keeps a null one and a loyalty level without a code is none; Product, ProductCategory and ProductsListResponse are the contract's and 4.x's take the Legacy names; popupPresentationDelegate and the deprecated initPush are declared; the console log of requests comes only with debug and never carries the request's data, the push token or the /init answer (b4fa4a3)
* **sdk:** the root is the contract's — PersonaClick.instance and PersonaClick.register beside the released getInstance and registerShops, a lookup the app gets wrong throws a PersonaClickError of type unknownShop or ambiguousShop that the released UnknownShopIdError and AmbiguousShopError extend, initialize of a live shop returns it and keeps its configuration, the instance has shopId, deviceId and sessionId null while there is none, state and onStateChange, and PersonaClickConfig takes logLevel with debug as its deprecated form, deviceId, sendAdvertisingId, enableAutoPopupPresentation, needReInitialization and storageKey for the native SDK (777c2ea)
* **sdk:** tracking.purchase takes the contract's PurchaseTrackingRequest — the order and its PurchaseItem lines without quantity, the attribution as the call's source — and hands the native SDK, or the request sent from JavaScript, only the contract's fields with a warning about the others, while the deprecated trackPurchase takes 4.x's request as LegacyPurchaseTrackingRequest and sends it whole as before (8e0903e)
* **sdk:** TrackingSourceType has slider and agentSearch, as the contract has them — without the native module they are sent, with it an event or setSource with one is refused with invalidArgument before the module, since the native SDKs' TrackingSourceType has neither yet, and the earlier track with such a recommended_by goes through the native queue as it is (cd7011e)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **sdk:** with the native module a shop runs on the native SDK: its init, device id and session come from it, and tracking goes through its queue on disk — the contract's tracking namespace and the earlier track methods alike (bcb1e61)
* **sdk:** with the native module every namespace of the contract is sdk.<namespace>.<method> on the native SDK, tracking calls the native tracking methods instead of building its events, and the earlier methods delegate to the namespaces with the results they gave (a597a60)
* **sdk:** with the native module the push events and the token go to the native SDK — the events through the shop's queue once per message, with the A/B group and no session, the token by the week's rule with platform and push_provider as the platform has them — and a push of a shop not started in the process through its native push handling on Android; receiving stays in JavaScript and now installs its handlers before the permission and the token, tracks a dismissal as closed and a tap also when the app's callback takes it, keeps the push's own data in the notification it draws, reads src of a direct APNs push, and sets a background handler as the SDK is imported (08a1af6)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** a product card takes a heart in the corner of its image, the lists, the recommender block and the results screens the ids of the favorite products; without onFavoriteChange nothing changes (b0dcadb)
* **ui:** an icon-only button is a square — LG 48, MD 40, SM 32 with the icon in the middle (f873729)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** design system tokens and base components (525e59d)
* **ui:** dots as bars, the product gallery and the photo viewer use them (00b5921)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** PersonalizationCartBar — the total of the cart (cb838c9)
* **ui:** PersonalizationCartItem — a product of the cart; a number field hands over the typed value when the typing ends (213b935)
* **ui:** PersonalizationCategoryCard (421096b)
* **ui:** PersonalizationDrawer — a full-screen menu of categories (367a600)
* **ui:** PersonalizationDropdown — a single choice menu under its anchor (f07822e)
* **ui:** PersonalizationFieldLabel and PersonalizationFieldMessage; the input field takes a label, a message and the error look, the number and password types, and draws its icons as designed — the magnifier Text/Secondary, the cross and the arrow Text/Hint (99ffb29)
* **ui:** PersonalizationHeader, PersonalizationProgressBar, PersonalizationState and PersonalizationMenuItem; a button is a button to the screen reader and takes its label (1ac0410)
* **ui:** PersonalizationHeartBadge, PersonalizationRatingFull and PersonalizationReviewStars (b1bf5e6)
* **ui:** PersonalizationMessage — an incoming message (1206b9c)
* **ui:** PersonalizationMessageGroup (bda5251)
* **ui:** PersonalizationOrderCard (0892ff8)
* **ui:** PersonalizationOrderProduct (e2f8077)
* **ui:** PersonalizationPageTitle, PersonalizationSectionTitle, PersonalizationMessageDate, PersonalizationModalBar and PersonalizationAlertBar; the typings are checked to declare what the kit exports (a955e88)
* **ui:** PersonalizationProductGallery — the pictures of a product (7043b3e)
* **ui:** PersonalizationProductReview (34a6294)
* **ui:** PersonalizationProfileCard (e669858)
* **ui:** PersonalizationRadioGroup — a list of radios with a single choice, and its gallery entry (ec6a41e)
* **ui:** PersonalizationRatingBars (1ab0b80)
* **ui:** PersonalizationRatingSummary (fa66b61)
* **ui:** PersonalizationReviewedProduct (c573b9a)
* **ui:** PersonalizationReviewPhotos (7d7078d)
* **ui:** PersonalizationReviewPhotoViewer — the photos of a review full screen (da6396e)
* **ui:** PersonalizationStatus and PersonalizationAvatar (7cf85df)
* **ui:** PersonalizationToggle, PersonalizationRadio and PersonalizationRadioWithLabel (20f98cf)
* **ui:** PersonalizationUserReview (dc2a78a)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the action of the cart bar can be disabled (87446e8)
* **ui:** the avatar takes info, success, warning and danger grounds (580755e)
* **ui:** the badge takes primary, secondary, success and info, the button group text segments and the secondary view, the checkbox with a label the SM size; a disabled check mark is Text/Light Hint and the rating star Warning Subtle or Neutral Subtle (0fdac17)
* **ui:** the check-shield icon of the popup's icon view, shown in the gallery (07cc757)
* **ui:** the dots can stand on dark (9aba3f1)
* **ui:** the heart badge takes the LG size of 32 (3651ac2)
* **ui:** the icon view of the in-app popup draws check-shield when the host gives no icon (4ae842b)
* **ui:** the icons of the kit's base components join the set, as drawn in their own boxes (5136584)
* **ui:** the instant search field can take the focus as it appears (autoFocus) (7d52d6e)
* **ui:** the kit's tokens follow the updated design — the semantic heavy and subtle steps, success, the neutral ramps, the brand steps, the survey ground, the disabled opacity and the Medium weight; a light text field is white and a dark Neutral Subtle is #333333 (457da1c)
* **ui:** the text input field can take many lines (ccf2558)
* **ui:** the title of a category takes an arrow to its subcategories; the category screen hands it to the host (52fd142)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### Performance Improvements

* **sdk:** a v3 stories feed reuses the did it was loaded with instead of queueing for it again, and reads the saved poll answers and the mute choice at once (625e88c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



# 5.1.0 (2026-12-14)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **events:** each SdkEvents subscription is its own, so unsubscribing one leaves another with the same callback (dfc27a8)
* **games:** a game that replaces a game is drawn as a new page in the same modal — on iOS the new modal did not come up while the old one was leaving (6bddc71)
* **games:** cancel pending opens on close and host removal (c0f9fa9)
* **games:** revalidate replacement after close callbacks (53615fb)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **popups:** "Copy" of a banner of a group shows its toast — the layer of <SdkPopupOverlay> keeps a toast at its root for the banners on the app's screen, which have no root over the screen of their own (0197a41)
* **popups:** a banner group of the priority rotation draws each banner as its own view, so the banner that takes the place of another one sends its show and counts its frequency, and the form of the previous one does not move over to it (ae59150)
* **popups:** a banner of a group stops checking whether it is on the screen once it is seen — the check ran every second for as long as the group stayed (2678a34)
* **popups:** a carousel of banners keeps its page when its width changes (a rotation) — the scroll offset follows the new width (7958bf3)
* **popups:** a popup of a trigger whose promo code and images came after the app left its screen, went to the background, dropped it from the list or switched the popups or their automatic presentation off is not shown, sends no show and spends no frequency; a popup of every screen is checked for the screen opened meanwhile (eb8da45)
* **popups:** a popup or a banner closed before it was shown — a countdown that ended on a page of a carousel nobody looked at, or at once — sends no close, as it sent no show (4b7a7ed)
* **popups:** a popup the new list sends unchanged stays the same object, and a banner group keeps the banner whose key and design are the same, so a list refresh no longer prepares the group's banners anew — the wheel keeps its prize and promo code, the form-first wheel remembers the sent form and sends no second prize (9a1939a)
* **popups:** the layer draws the record of the engine itself, not a copy — a popup drawn anew (a toast moving into a modal) keeps the wheel's prize and its promo_code set after the show (6ec36a1)
* **popups:** the popups and banners of one promo code list prepared at once wait for one promo_codes/fetch instead of sending one each (17e58a1)
* **popups:** while a game of the SDK holds the screen — it opens, is open or its modal is still leaving — the popups v3 of triggers and the manual ones wait without show and come up after it if they still fit (the same screen, the foreground, the list, frequency and limits), and the old in-app popups wait too; the game of a popup's button comes up at once in the popup's modal, the popup closes with close only once the game is on the screen and follows its fallback link if the game does not come up, its empty modal stays under the game until the game is gone, so iOS no longer loses a modal over the game's one and keeps the slot taken; an opening gives up after 15 s without the SDK's did (3f65328)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** a back swipe on the first v3 story closes the viewer as the web SDK does, and so does one over stories with nothing to show, which are marked viewed; a valid background opacity of a v3 text block replaces the alpha of an #RRGGBBAA or rgba() colour, which keeps its own alpha without one; a link to a story with nothing to show passes it on (08ee2f1)
* **sdk:** a call made right after deleteUserCredentials waits until the wipe is over on both platforms — Android starts its wipe after the native call returns, so a tracking event accepted meanwhile was wiped with the forgotten customer, where iOS's tracking line keeps it for the next one; JavaScript now hands the calls made after the wipe to the native module once it settled, and a failed wipe holds back nothing (f32c632)
* **sdk:** a forward swipe on the last v3 story marks it viewed and closes the viewer, and a vertical swipe longer than 100 up or down closes a v3 viewer, as the web SDK does; the legacy feed keeps its edges and its swipe down (4159eeb)
* **sdk:** a horizontal swipe in a v3 stories viewer counts only by its length past 100, as the web SDK's swipeLength, so a short fast flick neither changes the story nor closes the viewer at the first or last one; the legacy feed keeps 60 and the fling (3d7cf6d)
* **sdk:** a native deleteUserCredentials that fails no longer leaves the shop's JavaScript calls waiting — the device id, the session and the queue's state taken before the wipe come back, unless the native SDK told another device id meanwhile, and the calls made while it ran go with the customer they had (90b82bc)
* **sdk:** a push's code and type are strings wherever the SDK reads them — PushPayloadParser.typeAndCode writes a number as one, as the iOS parser does, and reads an id sent as { id } — and the default tap handling reads the push's event as it came, an APNs object or an FCM JSON string, and takes a direct APNs push without a message id as its own push, by its src, instead of the first push kept (c7c4119)
* **sdk:** a registered shop's push is drawn at once — its delivered event goes as it comes and is not waited for before the notification, opened follows delivered, and the headless task waits for the two at most ten seconds, so a request that hangs neither delays the push nor holds the task (e6dc838)
* **sdk:** a server popup of the native SDK is shown as it comes, since Android 2.55.0 and iOS 3.41.0 hand it over once its delay passed, so it no longer waits its delay twice; a popup this JavaScript gets itself, without the native module, still waits it (3ce8f0f)
* **sdk:** a server popup the native module held reaches its own shop — JavaScript keeps one subscription for every shop's popups and hands each to the listeners of its shop, and a popup no listener of its shop hears yet, the native replay to the first shop's listener among them, waits up to a minute for that shop's instance instead of being dropped; a released shop's held popups go (ec7155d)
* **sdk:** a shop registered without an instance sends the push events JavaScript sends for it to its apiDomain — PersonaClick.register hands the shop's hosts to the requests at once, as its instance will, and leaves a live instance its own (c86f97d)
* **sdk:** a skipped v3 stories slide is passed forward with its segment filled and stepped over backward without a new view, a start on it moves to the next shown slide, a story with nothing to show is passed and marked viewed while it stays in the bar, the viewer that has nothing to show closes without an empty screen, and back on the first slide of the first v3 story closes the viewer as the web SDK does; the legacy feed keeps its restart (b0a990a)
* **sdk:** a stories poll counts as answered exactly as hasAnswer of the web SDK — any non-empty option_ids, a non-empty text string or a rate that is a number — a saved answer that cannot be read is removed as an expired one is, and tests pin the order: a fresh feed's answer, then one sent in this process, then the saved record (645047c)
* **sdk:** a v3 product slide shows only its own buttons, without the kit's product button, and a v3 slide whose type is neither image nor video and that has no product is skipped without a view, as the web SDK does; the legacy feed keeps both (ce42e78)
* **sdk:** a v3 stories text block whose background opacity is the number 0 or false paints its colour opaque, as calculateOpacity of the web SDK takes any falsy opacity for none; only the strings 0 and 0% make it transparent (d50dabc)
* **sdk:** a vertical swipe closes a v3 stories viewer only by its length, past 100 up or down, as the web SDK does; a short fast flick no longer closes it, and the legacy feed keeps its rule (cdd3ca7)
* **sdk:** every promise of the Android module settles whatever its native call throws — the body of each method with a promise rejects with invalidArgument on any exception, as iOS does for an unexpected error, and a result the maps cannot hand over rejects with decoding — so the shop's start and the calls that wait for it can no longer hang (2d094c3)
* **sdk:** flush and deleteUserCredentials keep the order of the tracking calls around them — on iOS both run on the shop's tracking line, as Android's queue orders them, so a flush sends the events sent before it and a wipe takes them while the events sent after it wait for the next customer, and JavaScript hands both to the native module one step after the start, as a namespace's call, so a call made after them no longer overtakes them (8351d64)
* **sdk:** flush resolves with nothing on both platforms: Android's module answered null (cf349fb)
* **sdk:** getProbabilityToPurchase asks API v3 on the account host and reads the prediction from payload: the old path answers 503 (c1350f4)
* **sdk:** on Android the popups held while JavaScript could not hear them go to it in the order they came (703c772)
* **sdk:** on iOS a shop's tracking events reach its queue in the order JavaScript sent them: each waits on the shop's line for the one before it to be accepted or refused instead of starting in a task of its own, the banners, popupShown, the raw queue event and setSource with them; a refused event holds back none, and releaseShop drops the shop's line (4173090)
* **sdk:** paging a v3 stories viewer keeps 60 or a fast flick, as the platforms' pagers do; only the closing swipes — back on the first story and forward on the last — need a length past 100, as the web SDK (8147c35)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **sdk:** recommend, search and tracking send the device's A/B segment, as Android, iOS and the JS SDK do; a recommender block under an A/B test no longer answers an error (f6c1954)
* **sdk:** review() without a channel sends the channel of the app's platform — android_app on Android, ios_app on iOS — where 4.x read the stream and sent ios_app for any stream but android, the default react-native too (ee8700f)
* **sdk:** Segment.type is a string on both platforms, empty when the server gives a segment none, as Android 2.55.0 and iOS 3.41.0 have it, and the module's maps take the native models whose agent message id may be null and whose agent product reason is never null (7cd7d3e)
* **sdk:** stories.get hands over a slide's and a text block's style the block does not set as "", as the contract and both native SDKs have it, in place of null (d659a31)
* **sdk:** text blocks of a stories slide start under the measured top of its body, so they no longer sit under the header row of a v3 slide (dc6e89a)
* **sdk:** the account's host by default is built from the API's address — the API's host with app. for api. — in place of the literal app.personaclick.ru, for the purchase prediction and for popups v3 alike, so the mirror's build, whose rules rewrite the API's address whole but would turn the literal into a host that does not exist, gets its own account host; the tests that pin the default host build it the same way (a51c7b6)
* **sdk:** the background opacity of a v3 stories text block is read as calculateOpacity of the web SDK — a number is a percent with or without %, so 0.5 is half a percent — and a colour with no opacity, or one out of 0–100, is painted opaque; the legacy feed keeps its fractions (a5f7b3a)
* **sdk:** the built-in texts of a stories poll are the web SDK's three English constants — Answer again, the send error and Send — replaced by the host's texts, the element's labels and, on a submit button, submit_label; the device and iOS preferred languages are no longer read for them (a8cac46)
* **sdk:** the built-in texts of a stories poll follow the language the user chose on an iOS device, not the app locale Intl reports, so an app without a Russian localization shows them in Russian on a Russian system; Android keeps the device locale (3eaf804)
* **sdk:** the colour of a v3 stories slide and the fills of a poll card are read by one parser — #RGB, #RRGGBB, #RRGGBBAA, rgb() and rgba() — and a slide painted by its background_color takes the kit scheme whose text contrasts more with it by WCAG, a translucent colour laid over the black of the viewer (d9c8740)
* **sdk:** the deprecated trackEvent sends what 4.0.26 sent — built as 4.x built it and handed to the native queue's raw push/custom entry, so a value or time with a fraction or past 32 bits is no longer refused — and tracking.custom takes time and value as whole 32-bit numbers on Android, iOS and without the native module alike, the range Android's native custom holds (3c663bb)
* **sdk:** the deprecated trackSource stores what 4.x stored — with the native module a source it takes goes there with the code as a string and replaces one kept 4.x's way, and a source the native SDKs do not take yet, slider, agent_search, an unknown type or an empty code, is stored in 4.x's keys instead of being dropped and moves to the native SDK at a later start once it takes it, within its 48 hours; what stays different is in Migrating to 5.0 (f876a21)
* **sdk:** the earlier data methods behave as in 4.0.26 with the native module too — they send their own requests from JavaScript with the parameters they are given and resolve with the server's answer and its errors as before, only the device id, the session and the A/B group are the native SDK's — pinned by a parity test against 4.0.26's requests and results; apiDomain and appDomain reach the JavaScript requests too (c670894)
* **sdk:** the header of a stories slide is drawn over the poll cards, its progress, close and share stay tappable when a card goes under them and its empty parts let taps through; a card keeps 16 from the sides and its bottom 16 above the sound button and products row when they show, else above the safe area (87767ca)
* **sdk:** the header row of a v3 stories slide takes the kit's SM Emphasized title and XS subtitle beside its 40 icon with a gap of 12, the same on all platforms (bcf32cc)
* **sdk:** the iOS module compiles on the old architecture without the codegen spec — PersonaClickNative.mm takes the spec, its conformance and getTurboModule only where the new architecture is on or the spec was generated, and is a plain event emitter otherwise, so the SDK runs in JavaScript there as the README says (cdce601)
* **sdk:** the popups of the native SDK's answers are shown by JavaScript as 4.0 showed its own — the native SDK draws none and hands each one over as the server sent it, so <SdkPopupOverlay> shows it, or the app's popupPresentationDelegate gets it, and it is reported shown through the native tracking; one that comes while JavaScript cannot hear it waits a minute for it (c8dd65a)
* **sdk:** the prediction's client_id is typed as the number API v3 sends (e7a6bfd)
* **sdk:** the push token 4.x kept in AsyncStorage goes to the native SDK on its start, unless the native SDK has it already — the app's push registration finds the kept token and sends nothing, so without this the native SDK never knew the shop's token, neither for getPushToken nor for its weekly resend (f122b69)
* **sdk:** the same answer gives the same models on Android and iOS — profile.get has an empty map for no custom properties, the server's [] too, profile.getOrders and its lines' products have null where a released model kept "" or 0 for none and taxFree false, a history message's campaignId is null for none and its statistics false, iOS reads an order product's discount as Android does and keeps its sales rate's shortest form — and the deprecated trackPurchase sends an attribution the two native purchases take differently, web_push_digest among them, as 4.0.26 sent it, through the native queue on both (e593b56)
* **sdk:** the SDK's Notifee background handler no longer replaces the app's — Notifee keeps one, so the SDK wraps notifee.onBackgroundEvent as it is imported and a handler the app sets afterwards runs beside the SDK's: both hear every event, the event's result is the app's, and the SDK's handling of its own notifications still runs when the app's fails (ddbbb91)
* **sdk:** the sound button of a v3 stories video shows once the video loads and has an audio track or the player cannot tell — an empty track list on iOS, built from the audio selection group, is not taken as silence — and is hidden only when Android confirms none; volume up unmutes only the open viewer, the button's choice alone is kept per shop, and v3 keeps its sound apart from the legacy viewers also without a shop (78e08f7)
* **sdk:** the typings of the v3 stories viewer carry its v3, positions, onSlideRestart, onStoryLeave and onHeaderPress props and the header element, and the gate test checks that each v3 prop of the viewer is typed and dropped by the kit (2f888d1)
* **sdk:** track() keeps its place among the tracking calls made around it — every call of the native module takes its turn when the app makes it and is handed over once the calls before it were, so a track whose fields are still being built holds the tracking.*, setSource and namespace calls made after it instead of being overtaken by them, and a call that fails holds back none (1ab9424)
* **sdk:** tracking in the story viewer no longer gets in the way of a tap: a product tap no longer throws a TypeError before its link opens, and a failed click or view no longer leaves an unhandled rejection (5ac1291)
* **stories:** a font of the project that the app registers later is found on the next showing (38337a5)
* **stories:** a widget's answer that comes after the visitor left its slide makes no goto_slide_id transition from the slide on the screen — the answer keeps the slide of the render it was given in (53e84fd)
* **stories:** posterWatch and setStoryState are declared before the render reads them — the media timeout of a slide under the poster watch and the dependencies of the stories' handle read them in their temporal dead zone (undefined once the build turns const into var) (c14f2a5)
* **stories:** the answers of the slide's widgets are kept on the device as the polls' and the web SDK's — 90 days under the shop, did, story and uniqid, read with the feed, written after an accepted answer and the previous one of a 409, the feed's answer winning and a saved one whose options are all gone dropped (5c83253)
* **stories:** the bar's cover videos pause while the bar itself is out of the window (27de49c)
* **stories:** the previous answer of a widget that a 409 returns brings its widget_score to the campaign as a new answer does, as in the web SDK, without widget_answer (2ef06a9)
* **stories:** the saved folder that comes after the visitor opened a story, or tapped the folder again, does not replace what is open (a8646aa)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a native module brings a shop up on the native Android and iOS SDKs' new core and tells JavaScript its state, device id and session; nothing in the SDK's JavaScript uses it yet (8c8c082)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** a shop whose app names no stream runs as react-native on both platforms, as the contract has it — the native SDK starts it so, and the requests JavaScript still sends for it carry it, a registered shop and its push sent from JavaScript too; an app's own stream is kept, and without the native module the SDK sends what 4.x sent (8b03e27)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** on Android a tracking call settles once the native queue took the event, as on iOS: the module tracks through the bridges' tracking.queued of the Android SDK, pinned to its commit until v2.54.0, so an event the server refuses later no longer rejects it, and a tracking promise resolves with nothing on both platforms (cfebe5e)
* **sdk:** on iOS the notification history carries what it carries on Android — the module hands the answer's status and each message's channel, campaignId and statistics as Android's does, on the iOS SDK pinned to its revision until 3.41.0 — and the types say a message's fields are on both platforms and its statistics are booleans (5ba04f4)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** slider and agentSearch reach the native SDKs as their bridge-only raw sources — NamespaceArgs.sourceOf builds them with TrackingSource.fromWire on Android and TrackingSource(rawType:code:) on iOS, so an event's source, setSource and a purchase's recommendedBy go with slider and agent_search instead of being refused; the deprecated trackSource hands them to the native SDK and a start moves a stored one there, track sends them through the native tracking methods and trackPurchase through the native purchase (3679a3f)
* **sdk:** stories from the v3 feed behave as the web SDK's, drawn with the kit — media is decided by type, background_color paints a slide without media too with the kit scheme following it, text blocks default to the kit body size and read text_bold and text_italic, the header element shows its icon, title and subtitle and a tap sends click and opens its link, a button without a link only sends click, a story opens at the feed's start_position or where it was left in the session and its ring follows the feed's viewed and leaving it forward, view goes again on a restart of the first slide, the mute choice is kept on the device per shop and the button shows only for a video with sound, the share link is the slide's or the campaign's as is, and copying a promo code sends no click; the legacy feed keeps the kit's rules (c52edbe)
* **sdk:** stories v3 polls work as the web SDK's — an answer is kept on the device for 90 days under the shop, did, poll type, code, story and slide, read with the feed, written back to the feed element and to the device after a send, the feed's answer winning over it; a scale whose band asks a question asks it after the rate with a 5000-character comment sent as a second review of the same rate, then shows the band's success; answers and reviews carry source_type stories with the story and slide ids as strings instead of story_id and slide_id; the card shows what the web card shows in the kit's look, the scale coloured with the kit's Danger and Warning, placed at y_offset and lifted 16 above the slide's bottom; built-in texts follow the device language (f927be9)
* **sdk:** stories v3 requests carry the identity of the web SDK — the feed, the story by link and the events send shop_id, did, sid of the native session, segment as the device's A/B group (empty when unknown), stream (react-native when the shop names none) and testmode=true while the test mode of popups v3 is on; poll answers and reviews send the same without segment, and an event's story_id is a number when numeric and its slide_id a string (9fce785)
* **sdk:** the instance has flush, release and deleteUserCredentials of the contract: release stops it for good and every later call rejects with notInitialized, deleteUserCredentials forgets the customer in the native SDK and in what JavaScript still keeps — its device id and session, the stored identity, the source, the push token's date, the recent searches — and the push token goes to the next device id; without the native module JavaScript does the same itself (d530f2c)
* **sdk:** the namespaces are typed for apps — sdk.products, sdk.search and the rest with the contract's models, the earlier methods marked deprecated with their replacements — and notifications.setPushToken reports the provider the token was registered with (b0f1077)
* **sdk:** the namespaces' models are the contract's — a field the contract always fills is typed without null in stories, sliders, loyalty, reviews, the search agent and the product counters, clientId of the purchase prediction is a string, an order's sums are strings and its line's product an OrderProduct whose fields may be null, Query, ColorFilter, SizeFilter and ProductCounterTriggers are named, loyalty's currentTime is HH:MM, and on both platforms stories.get gives null for the style a block does not set and the search agent an empty reason for a product without one (bdf1ff4)
* **sdk:** the native module calls every namespace of the native SDKs (Android 2.53.0, iOS 3.40.0) through typed methods and hands their models to JavaScript as maps with the contract's field names; nothing in the SDK's JavaScript uses them yet (ef80133)
* **sdk:** the native module flushes, releases and forgets a shop's customer on the native SDKs — flush, releaseShop and deleteUserCredentials take the shop and settle as the native methods do, and a released shop is no longer told to JavaScript; nothing in the SDK's JavaScript uses them yet (8fa9e55)
* **sdk:** the native module starts a shop through the native SDKs' bridge entry (Android 2.52.0, iOS 3.39.0) and hands over the A/B group JavaScript kept; the stored group follows the native one (6353277)
* **sdk:** the package is 5.0.0-0, so the merge's patch bump publishes 5.0.0 (401f444)
* **sdk:** the package is 5.1.0-0, so the merge's patch bump publishes 5.1.0 (81c0ef2)
* **sdk:** the pushes match the contract — PushEvent is also the type of an event, delivered, opened, clicked or closed, PersonaClick.handlePush resolves with the shop the push went to or null and tracks nothing for a push without id and type, notifications.setPushToken takes hms on Android and refuses apns there as hms on iOS, and notifications.getHistory resolves with NotificationHistory, the server's status and the messages, an empty text of a message null on both platforms (bb55427)
* **sdk:** the rest of the contract closes in the bridge — notifications.setCallbacks and PersonaClick.setPushCallbacks hear each push the SDK handles as PushPayload once its event was accepted, once per event of a message, and onToken the tokens its own registration gets; getPushToken also knows the token the native SDK kept from an earlier start, read with the shop's snapshot; PersonaClick.setLogHandler hands the app the native SDKs' log messages as SdkLogMessage through the module's PersonaClickLog event; sendAdvertisingId reaches the native config; slider and agentSearch go to the module, which refuses them in NamespaceArgs.sourceOf until the native SDKs have them; an agent message without an id keeps a null one and a loyalty level without a code is none; Product, ProductCategory and ProductsListResponse are the contract's and 4.x's take the Legacy names; popupPresentationDelegate and the deprecated initPush are declared; the console log of requests comes only with debug and never carries the request's data, the push token or the /init answer (b4fa4a3)
* **sdk:** the root is the contract's — PersonaClick.instance and PersonaClick.register beside the released getInstance and registerShops, a lookup the app gets wrong throws a PersonaClickError of type unknownShop or ambiguousShop that the released UnknownShopIdError and AmbiguousShopError extend, initialize of a live shop returns it and keeps its configuration, the instance has shopId, deviceId and sessionId null while there is none, state and onStateChange, and PersonaClickConfig takes logLevel with debug as its deprecated form, deviceId, sendAdvertisingId, enableAutoPopupPresentation, needReInitialization and storageKey for the native SDK (777c2ea)
* **sdk:** tracking.purchase takes the contract's PurchaseTrackingRequest — the order and its PurchaseItem lines without quantity, the attribution as the call's source — and hands the native SDK, or the request sent from JavaScript, only the contract's fields with a warning about the others, while the deprecated trackPurchase takes 4.x's request as LegacyPurchaseTrackingRequest and sends it whole as before (8e0903e)
* **sdk:** TrackingSourceType has slider and agentSearch, as the contract has them — without the native module they are sent, with it an event or setSource with one is refused with invalidArgument before the module, since the native SDKs' TrackingSourceType has neither yet, and the earlier track with such a recommended_by goes through the native queue as it is (cd7011e)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **sdk:** with the native module a shop runs on the native SDK: its init, device id and session come from it, and tracking goes through its queue on disk — the contract's tracking namespace and the earlier track methods alike (bcb1e61)
* **sdk:** with the native module every namespace of the contract is sdk.<namespace>.<method> on the native SDK, tracking calls the native tracking methods instead of building its events, and the earlier methods delegate to the namespaces with the results they gave (a597a60)
* **sdk:** with the native module the push events and the token go to the native SDK — the events through the shop's queue once per message, with the A/B group and no session, the token by the week's rule with platform and push_provider as the platform has them — and a push of a shop not started in the process through its native push handling on Android; receiving stays in JavaScript and now installs its handlers before the permission and the token, tracks a dismissal as closed and a tap also when the app's callback takes it, keeps the push's own data in the notification it draws, reads src of a direct APNs push, and sets a background handler as the SDK is imported (08a1af6)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** design system tokens and base components (525e59d)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### Performance Improvements

* **sdk:** a v3 stories feed reuses the did it was loaded with instead of queueing for it again, and reads the saved poll answers and the mute choice at once (625e88c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 5.0.1 (2026-11-24)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** a back swipe on the first v3 story closes the viewer as the web SDK does, and so does one over stories with nothing to show, which are marked viewed; a valid background opacity of a v3 text block replaces the alpha of an #RRGGBBAA or rgba() colour, which keeps its own alpha without one; a link to a story with nothing to show passes it on (08ee2f1)
* **sdk:** a call made right after deleteUserCredentials waits until the wipe is over on both platforms — Android starts its wipe after the native call returns, so a tracking event accepted meanwhile was wiped with the forgotten customer, where iOS's tracking line keeps it for the next one; JavaScript now hands the calls made after the wipe to the native module once it settled, and a failed wipe holds back nothing (f32c632)
* **sdk:** a forward swipe on the last v3 story marks it viewed and closes the viewer, and a vertical swipe longer than 100 up or down closes a v3 viewer, as the web SDK does; the legacy feed keeps its edges and its swipe down (4159eeb)
* **sdk:** a horizontal swipe in a v3 stories viewer counts only by its length past 100, as the web SDK's swipeLength, so a short fast flick neither changes the story nor closes the viewer at the first or last one; the legacy feed keeps 60 and the fling (3d7cf6d)
* **sdk:** a native deleteUserCredentials that fails no longer leaves the shop's JavaScript calls waiting — the device id, the session and the queue's state taken before the wipe come back, unless the native SDK told another device id meanwhile, and the calls made while it ran go with the customer they had (90b82bc)
* **sdk:** a push's code and type are strings wherever the SDK reads them — PushPayloadParser.typeAndCode writes a number as one, as the iOS parser does, and reads an id sent as { id } — and the default tap handling reads the push's event as it came, an APNs object or an FCM JSON string, and takes a direct APNs push without a message id as its own push, by its src, instead of the first push kept (c7c4119)
* **sdk:** a registered shop's push is drawn at once — its delivered event goes as it comes and is not waited for before the notification, opened follows delivered, and the headless task waits for the two at most ten seconds, so a request that hangs neither delays the push nor holds the task (e6dc838)
* **sdk:** a server popup of the native SDK is shown as it comes, since Android 2.55.0 and iOS 3.41.0 hand it over once its delay passed, so it no longer waits its delay twice; a popup this JavaScript gets itself, without the native module, still waits it (3ce8f0f)
* **sdk:** a server popup the native module held reaches its own shop — JavaScript keeps one subscription for every shop's popups and hands each to the listeners of its shop, and a popup no listener of its shop hears yet, the native replay to the first shop's listener among them, waits up to a minute for that shop's instance instead of being dropped; a released shop's held popups go (ec7155d)
* **sdk:** a shop registered without an instance sends the push events JavaScript sends for it to its apiDomain — PersonaClick.register hands the shop's hosts to the requests at once, as its instance will, and leaves a live instance its own (c86f97d)
* **sdk:** a skipped v3 stories slide is passed forward with its segment filled and stepped over backward without a new view, a start on it moves to the next shown slide, a story with nothing to show is passed and marked viewed while it stays in the bar, the viewer that has nothing to show closes without an empty screen, and back on the first slide of the first v3 story closes the viewer as the web SDK does; the legacy feed keeps its restart (b0a990a)
* **sdk:** a stories poll counts as answered exactly as hasAnswer of the web SDK — any non-empty option_ids, a non-empty text string or a rate that is a number — a saved answer that cannot be read is removed as an expired one is, and tests pin the order: a fresh feed's answer, then one sent in this process, then the saved record (645047c)
* **sdk:** a v3 product slide shows only its own buttons, without the kit's product button, and a v3 slide whose type is neither image nor video and that has no product is skipped without a view, as the web SDK does; the legacy feed keeps both (ce42e78)
* **sdk:** a v3 stories text block whose background opacity is the number 0 or false paints its colour opaque, as calculateOpacity of the web SDK takes any falsy opacity for none; only the strings 0 and 0% make it transparent (d50dabc)
* **sdk:** a vertical swipe closes a v3 stories viewer only by its length, past 100 up or down, as the web SDK does; a short fast flick no longer closes it, and the legacy feed keeps its rule (cdd3ca7)
* **sdk:** every promise of the Android module settles whatever its native call throws — the body of each method with a promise rejects with invalidArgument on any exception, as iOS does for an unexpected error, and a result the maps cannot hand over rejects with decoding — so the shop's start and the calls that wait for it can no longer hang (2d094c3)
* **sdk:** flush and deleteUserCredentials keep the order of the tracking calls around them — on iOS both run on the shop's tracking line, as Android's queue orders them, so a flush sends the events sent before it and a wipe takes them while the events sent after it wait for the next customer, and JavaScript hands both to the native module one step after the start, as a namespace's call, so a call made after them no longer overtakes them (8351d64)
* **sdk:** flush resolves with nothing on both platforms: Android's module answered null (cf349fb)
* **sdk:** getProbabilityToPurchase asks API v3 on the account host and reads the prediction from payload: the old path answers 503 (c1350f4)
* **sdk:** on Android the popups held while JavaScript could not hear them go to it in the order they came (703c772)
* **sdk:** on iOS a shop's tracking events reach its queue in the order JavaScript sent them: each waits on the shop's line for the one before it to be accepted or refused instead of starting in a task of its own, the banners, popupShown, the raw queue event and setSource with them; a refused event holds back none, and releaseShop drops the shop's line (4173090)
* **sdk:** paging a v3 stories viewer keeps 60 or a fast flick, as the platforms' pagers do; only the closing swipes — back on the first story and forward on the last — need a length past 100, as the web SDK (8147c35)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **sdk:** recommend, search and tracking send the device's A/B segment, as Android, iOS and the JS SDK do; a recommender block under an A/B test no longer answers an error (f6c1954)
* **sdk:** review() without a channel sends the channel of the app's platform — android_app on Android, ios_app on iOS — where 4.x read the stream and sent ios_app for any stream but android, the default react-native too (ee8700f)
* **sdk:** Segment.type is a string on both platforms, empty when the server gives a segment none, as Android 2.55.0 and iOS 3.41.0 have it, and the module's maps take the native models whose agent message id may be null and whose agent product reason is never null (7cd7d3e)
* **sdk:** stories.get hands over a slide's and a text block's style the block does not set as "", as the contract and both native SDKs have it, in place of null (d659a31)
* **sdk:** text blocks of a stories slide start under the measured top of its body, so they no longer sit under the header row of a v3 slide (dc6e89a)
* **sdk:** the account's host by default is built from the API's address — the API's host with app. for api. — in place of the literal app.personaclick.ru, for the purchase prediction and for popups v3 alike, so the mirror's build, whose rules rewrite the API's address whole but would turn the literal into a host that does not exist, gets its own account host; the tests that pin the default host build it the same way (a51c7b6)
* **sdk:** the background opacity of a v3 stories text block is read as calculateOpacity of the web SDK — a number is a percent with or without %, so 0.5 is half a percent — and a colour with no opacity, or one out of 0–100, is painted opaque; the legacy feed keeps its fractions (a5f7b3a)
* **sdk:** the built-in texts of a stories poll are the web SDK's three English constants — Answer again, the send error and Send — replaced by the host's texts, the element's labels and, on a submit button, submit_label; the device and iOS preferred languages are no longer read for them (a8cac46)
* **sdk:** the built-in texts of a stories poll follow the language the user chose on an iOS device, not the app locale Intl reports, so an app without a Russian localization shows them in Russian on a Russian system; Android keeps the device locale (3eaf804)
* **sdk:** the colour of a v3 stories slide and the fills of a poll card are read by one parser — #RGB, #RRGGBB, #RRGGBBAA, rgb() and rgba() — and a slide painted by its background_color takes the kit scheme whose text contrasts more with it by WCAG, a translucent colour laid over the black of the viewer (d9c8740)
* **sdk:** the deprecated trackEvent sends what 4.0.26 sent — built as 4.x built it and handed to the native queue's raw push/custom entry, so a value or time with a fraction or past 32 bits is no longer refused — and tracking.custom takes time and value as whole 32-bit numbers on Android, iOS and without the native module alike, the range Android's native custom holds (3c663bb)
* **sdk:** the deprecated trackSource stores what 4.x stored — with the native module a source it takes goes there with the code as a string and replaces one kept 4.x's way, and a source the native SDKs do not take yet, slider, agent_search, an unknown type or an empty code, is stored in 4.x's keys instead of being dropped and moves to the native SDK at a later start once it takes it, within its 48 hours; what stays different is in Migrating to 5.0 (f876a21)
* **sdk:** the earlier data methods behave as in 4.0.26 with the native module too — they send their own requests from JavaScript with the parameters they are given and resolve with the server's answer and its errors as before, only the device id, the session and the A/B group are the native SDK's — pinned by a parity test against 4.0.26's requests and results; apiDomain and appDomain reach the JavaScript requests too (c670894)
* **sdk:** the header of a stories slide is drawn over the poll cards, its progress, close and share stay tappable when a card goes under them and its empty parts let taps through; a card keeps 16 from the sides and its bottom 16 above the sound button and products row when they show, else above the safe area (87767ca)
* **sdk:** the header row of a v3 stories slide takes the kit's SM Emphasized title and XS subtitle beside its 40 icon with a gap of 12, the same on all platforms (bcf32cc)
* **sdk:** the iOS module compiles on the old architecture without the codegen spec — PersonaClickNative.mm takes the spec, its conformance and getTurboModule only where the new architecture is on or the spec was generated, and is a plain event emitter otherwise, so the SDK runs in JavaScript there as the README says (cdce601)
* **sdk:** the popups of the native SDK's answers are shown by JavaScript as 4.0 showed its own — the native SDK draws none and hands each one over as the server sent it, so <SdkPopupOverlay> shows it, or the app's popupPresentationDelegate gets it, and it is reported shown through the native tracking; one that comes while JavaScript cannot hear it waits a minute for it (c8dd65a)
* **sdk:** the prediction's client_id is typed as the number API v3 sends (e7a6bfd)
* **sdk:** the push token 4.x kept in AsyncStorage goes to the native SDK on its start, unless the native SDK has it already — the app's push registration finds the kept token and sends nothing, so without this the native SDK never knew the shop's token, neither for getPushToken nor for its weekly resend (f122b69)
* **sdk:** the same answer gives the same models on Android and iOS — profile.get has an empty map for no custom properties, the server's [] too, profile.getOrders and its lines' products have null where a released model kept "" or 0 for none and taxFree false, a history message's campaignId is null for none and its statistics false, iOS reads an order product's discount as Android does and keeps its sales rate's shortest form — and the deprecated trackPurchase sends an attribution the two native purchases take differently, web_push_digest among them, as 4.0.26 sent it, through the native queue on both (e593b56)
* **sdk:** the SDK's Notifee background handler no longer replaces the app's — Notifee keeps one, so the SDK wraps notifee.onBackgroundEvent as it is imported and a handler the app sets afterwards runs beside the SDK's: both hear every event, the event's result is the app's, and the SDK's handling of its own notifications still runs when the app's fails (ddbbb91)
* **sdk:** the sound button of a v3 stories video shows once the video loads and has an audio track or the player cannot tell — an empty track list on iOS, built from the audio selection group, is not taken as silence — and is hidden only when Android confirms none; volume up unmutes only the open viewer, the button's choice alone is kept per shop, and v3 keeps its sound apart from the legacy viewers also without a shop (78e08f7)
* **sdk:** the typings of the v3 stories viewer carry its v3, positions, onSlideRestart, onStoryLeave and onHeaderPress props and the header element, and the gate test checks that each v3 prop of the viewer is typed and dropped by the kit (2f888d1)
* **sdk:** track() keeps its place among the tracking calls made around it — every call of the native module takes its turn when the app makes it and is handed over once the calls before it were, so a track whose fields are still being built holds the tracking.*, setSource and namespace calls made after it instead of being overtaken by them, and a call that fails holds back none (1ab9424)
* **sdk:** tracking in the story viewer no longer gets in the way of a tap: a product tap no longer throws a TypeError before its link opens, and a failed click or view no longer leaves an unhandled rejection (5ac1291)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a native module brings a shop up on the native Android and iOS SDKs' new core and tells JavaScript its state, device id and session; nothing in the SDK's JavaScript uses it yet (8c8c082)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** a shop whose app names no stream runs as react-native on both platforms, as the contract has it — the native SDK starts it so, and the requests JavaScript still sends for it carry it, a registered shop and its push sent from JavaScript too; an app's own stream is kept, and without the native module the SDK sends what 4.x sent (8b03e27)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** on Android a tracking call settles once the native queue took the event, as on iOS: the module tracks through the bridges' tracking.queued of the Android SDK, pinned to its commit until v2.54.0, so an event the server refuses later no longer rejects it, and a tracking promise resolves with nothing on both platforms (cfebe5e)
* **sdk:** on iOS the notification history carries what it carries on Android — the module hands the answer's status and each message's channel, campaignId and statistics as Android's does, on the iOS SDK pinned to its revision until 3.41.0 — and the types say a message's fields are on both platforms and its statistics are booleans (5ba04f4)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** slider and agentSearch reach the native SDKs as their bridge-only raw sources — NamespaceArgs.sourceOf builds them with TrackingSource.fromWire on Android and TrackingSource(rawType:code:) on iOS, so an event's source, setSource and a purchase's recommendedBy go with slider and agent_search instead of being refused; the deprecated trackSource hands them to the native SDK and a start moves a stored one there, track sends them through the native tracking methods and trackPurchase through the native purchase (3679a3f)
* **sdk:** stories from the v3 feed behave as the web SDK's, drawn with the kit — media is decided by type, background_color paints a slide without media too with the kit scheme following it, text blocks default to the kit body size and read text_bold and text_italic, the header element shows its icon, title and subtitle and a tap sends click and opens its link, a button without a link only sends click, a story opens at the feed's start_position or where it was left in the session and its ring follows the feed's viewed and leaving it forward, view goes again on a restart of the first slide, the mute choice is kept on the device per shop and the button shows only for a video with sound, the share link is the slide's or the campaign's as is, and copying a promo code sends no click; the legacy feed keeps the kit's rules (c52edbe)
* **sdk:** stories v3 polls work as the web SDK's — an answer is kept on the device for 90 days under the shop, did, poll type, code, story and slide, read with the feed, written back to the feed element and to the device after a send, the feed's answer winning over it; a scale whose band asks a question asks it after the rate with a 5000-character comment sent as a second review of the same rate, then shows the band's success; answers and reviews carry source_type stories with the story and slide ids as strings instead of story_id and slide_id; the card shows what the web card shows in the kit's look, the scale coloured with the kit's Danger and Warning, placed at y_offset and lifted 16 above the slide's bottom; built-in texts follow the device language (f927be9)
* **sdk:** stories v3 requests carry the identity of the web SDK — the feed, the story by link and the events send shop_id, did, sid of the native session, segment as the device's A/B group (empty when unknown), stream (react-native when the shop names none) and testmode=true while the test mode of popups v3 is on; poll answers and reviews send the same without segment, and an event's story_id is a number when numeric and its slide_id a string (9fce785)
* **sdk:** the instance has flush, release and deleteUserCredentials of the contract: release stops it for good and every later call rejects with notInitialized, deleteUserCredentials forgets the customer in the native SDK and in what JavaScript still keeps — its device id and session, the stored identity, the source, the push token's date, the recent searches — and the push token goes to the next device id; without the native module JavaScript does the same itself (d530f2c)
* **sdk:** the namespaces are typed for apps — sdk.products, sdk.search and the rest with the contract's models, the earlier methods marked deprecated with their replacements — and notifications.setPushToken reports the provider the token was registered with (b0f1077)
* **sdk:** the namespaces' models are the contract's — a field the contract always fills is typed without null in stories, sliders, loyalty, reviews, the search agent and the product counters, clientId of the purchase prediction is a string, an order's sums are strings and its line's product an OrderProduct whose fields may be null, Query, ColorFilter, SizeFilter and ProductCounterTriggers are named, loyalty's currentTime is HH:MM, and on both platforms stories.get gives null for the style a block does not set and the search agent an empty reason for a product without one (bdf1ff4)
* **sdk:** the native module calls every namespace of the native SDKs (Android 2.53.0, iOS 3.40.0) through typed methods and hands their models to JavaScript as maps with the contract's field names; nothing in the SDK's JavaScript uses them yet (ef80133)
* **sdk:** the native module flushes, releases and forgets a shop's customer on the native SDKs — flush, releaseShop and deleteUserCredentials take the shop and settle as the native methods do, and a released shop is no longer told to JavaScript; nothing in the SDK's JavaScript uses them yet (8fa9e55)
* **sdk:** the native module starts a shop through the native SDKs' bridge entry (Android 2.52.0, iOS 3.39.0) and hands over the A/B group JavaScript kept; the stored group follows the native one (6353277)
* **sdk:** the package is 5.0.0-0, so the merge's patch bump publishes 5.0.0 (401f444)
* **sdk:** the pushes match the contract — PushEvent is also the type of an event, delivered, opened, clicked or closed, PersonaClick.handlePush resolves with the shop the push went to or null and tracks nothing for a push without id and type, notifications.setPushToken takes hms on Android and refuses apns there as hms on iOS, and notifications.getHistory resolves with NotificationHistory, the server's status and the messages, an empty text of a message null on both platforms (bb55427)
* **sdk:** the rest of the contract closes in the bridge — notifications.setCallbacks and PersonaClick.setPushCallbacks hear each push the SDK handles as PushPayload once its event was accepted, once per event of a message, and onToken the tokens its own registration gets; getPushToken also knows the token the native SDK kept from an earlier start, read with the shop's snapshot; PersonaClick.setLogHandler hands the app the native SDKs' log messages as SdkLogMessage through the module's PersonaClickLog event; sendAdvertisingId reaches the native config; slider and agentSearch go to the module, which refuses them in NamespaceArgs.sourceOf until the native SDKs have them; an agent message without an id keeps a null one and a loyalty level without a code is none; Product, ProductCategory and ProductsListResponse are the contract's and 4.x's take the Legacy names; popupPresentationDelegate and the deprecated initPush are declared; the console log of requests comes only with debug and never carries the request's data, the push token or the /init answer (b4fa4a3)
* **sdk:** the root is the contract's — PersonaClick.instance and PersonaClick.register beside the released getInstance and registerShops, a lookup the app gets wrong throws a PersonaClickError of type unknownShop or ambiguousShop that the released UnknownShopIdError and AmbiguousShopError extend, initialize of a live shop returns it and keeps its configuration, the instance has shopId, deviceId and sessionId null while there is none, state and onStateChange, and PersonaClickConfig takes logLevel with debug as its deprecated form, deviceId, sendAdvertisingId, enableAutoPopupPresentation, needReInitialization and storageKey for the native SDK (777c2ea)
* **sdk:** tracking.purchase takes the contract's PurchaseTrackingRequest — the order and its PurchaseItem lines without quantity, the attribution as the call's source — and hands the native SDK, or the request sent from JavaScript, only the contract's fields with a warning about the others, while the deprecated trackPurchase takes 4.x's request as LegacyPurchaseTrackingRequest and sends it whole as before (8e0903e)
* **sdk:** TrackingSourceType has slider and agentSearch, as the contract has them — without the native module they are sent, with it an event or setSource with one is refused with invalidArgument before the module, since the native SDKs' TrackingSourceType has neither yet, and the earlier track with such a recommended_by goes through the native queue as it is (cd7011e)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **sdk:** with the native module a shop runs on the native SDK: its init, device id and session come from it, and tracking goes through its queue on disk — the contract's tracking namespace and the earlier track methods alike (bcb1e61)
* **sdk:** with the native module every namespace of the contract is sdk.<namespace>.<method> on the native SDK, tracking calls the native tracking methods instead of building its events, and the earlier methods delegate to the namespaces with the results they gave (a597a60)
* **sdk:** with the native module the push events and the token go to the native SDK — the events through the shop's queue once per message, with the A/B group and no session, the token by the week's rule with platform and push_provider as the platform has them — and a push of a shop not started in the process through its native push handling on Android; receiving stays in JavaScript and now installs its handlers before the permission and the token, tracks a dismissal as closed and a tap also when the app's callback takes it, keeps the push's own data in the notification it draws, reads src of a direct APNs push, and sets a background handler as the SDK is imported (08a1af6)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** design system tokens and base components (525e59d)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### Performance Improvements

* **sdk:** a v3 stories feed reuses the did it was loaded with instead of queueing for it again, and reads the saved poll answers and the mute choice at once (625e88c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



# 5.0.0 (2026-11-20)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** a call made right after deleteUserCredentials waits until the wipe is over on both platforms — Android starts its wipe after the native call returns, so a tracking event accepted meanwhile was wiped with the forgotten customer, where iOS's tracking line keeps it for the next one; JavaScript now hands the calls made after the wipe to the native module once it settled, and a failed wipe holds back nothing (f32c632)
* **sdk:** a native deleteUserCredentials that fails no longer leaves the shop's JavaScript calls waiting — the device id, the session and the queue's state taken before the wipe come back, unless the native SDK told another device id meanwhile, and the calls made while it ran go with the customer they had (90b82bc)
* **sdk:** a push's code and type are strings wherever the SDK reads them — PushPayloadParser.typeAndCode writes a number as one, as the iOS parser does, and reads an id sent as { id } — and the default tap handling reads the push's event as it came, an APNs object or an FCM JSON string, and takes a direct APNs push without a message id as its own push, by its src, instead of the first push kept (c7c4119)
* **sdk:** a registered shop's push is drawn at once — its delivered event goes as it comes and is not waited for before the notification, opened follows delivered, and the headless task waits for the two at most ten seconds, so a request that hangs neither delays the push nor holds the task (e6dc838)
* **sdk:** a server popup of the native SDK is shown as it comes, since Android 2.55.0 and iOS 3.41.0 hand it over once its delay passed, so it no longer waits its delay twice; a popup this JavaScript gets itself, without the native module, still waits it (3ce8f0f)
* **sdk:** a server popup the native module held reaches its own shop — JavaScript keeps one subscription for every shop's popups and hands each to the listeners of its shop, and a popup no listener of its shop hears yet, the native replay to the first shop's listener among them, waits up to a minute for that shop's instance instead of being dropped; a released shop's held popups go (ec7155d)
* **sdk:** a shop registered without an instance sends the push events JavaScript sends for it to its apiDomain — PersonaClick.register hands the shop's hosts to the requests at once, as its instance will, and leaves a live instance its own (c86f97d)
* **sdk:** every promise of the Android module settles whatever its native call throws — the body of each method with a promise rejects with invalidArgument on any exception, as iOS does for an unexpected error, and a result the maps cannot hand over rejects with decoding — so the shop's start and the calls that wait for it can no longer hang (2d094c3)
* **sdk:** flush and deleteUserCredentials keep the order of the tracking calls around them — on iOS both run on the shop's tracking line, as Android's queue orders them, so a flush sends the events sent before it and a wipe takes them while the events sent after it wait for the next customer, and JavaScript hands both to the native module one step after the start, as a namespace's call, so a call made after them no longer overtakes them (8351d64)
* **sdk:** flush resolves with nothing on both platforms: Android's module answered null (cf349fb)
* **sdk:** getProbabilityToPurchase asks API v3 on the account host and reads the prediction from payload: the old path answers 503 (c1350f4)
* **sdk:** on Android the popups held while JavaScript could not hear them go to it in the order they came (703c772)
* **sdk:** on iOS a shop's tracking events reach its queue in the order JavaScript sent them: each waits on the shop's line for the one before it to be accepted or refused instead of starting in a task of its own, the banners, popupShown, the raw queue event and setSource with them; a refused event holds back none, and releaseShop drops the shop's line (4173090)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **sdk:** recommend, search and tracking send the device's A/B segment, as Android, iOS and the JS SDK do; a recommender block under an A/B test no longer answers an error (f6c1954)
* **sdk:** review() without a channel sends the channel of the app's platform — android_app on Android, ios_app on iOS — where 4.x read the stream and sent ios_app for any stream but android, the default react-native too (ee8700f)
* **sdk:** Segment.type is a string on both platforms, empty when the server gives a segment none, as Android 2.55.0 and iOS 3.41.0 have it, and the module's maps take the native models whose agent message id may be null and whose agent product reason is never null (7cd7d3e)
* **sdk:** stories.get hands over a slide's and a text block's style the block does not set as "", as the contract and both native SDKs have it, in place of null (d659a31)
* **sdk:** the account's host by default is built from the API's address — the API's host with app. for api. — in place of the literal app.personaclick.ru, for the purchase prediction and for popups v3 alike, so the mirror's build, whose rules rewrite the API's address whole but would turn the literal into a host that does not exist, gets its own account host; the tests that pin the default host build it the same way (a51c7b6)
* **sdk:** the deprecated trackEvent sends what 4.0.26 sent — built as 4.x built it and handed to the native queue's raw push/custom entry, so a value or time with a fraction or past 32 bits is no longer refused — and tracking.custom takes time and value as whole 32-bit numbers on Android, iOS and without the native module alike, the range Android's native custom holds (3c663bb)
* **sdk:** the deprecated trackSource stores what 4.x stored — with the native module a source it takes goes there with the code as a string and replaces one kept 4.x's way, and a source the native SDKs do not take yet, slider, agent_search, an unknown type or an empty code, is stored in 4.x's keys instead of being dropped and moves to the native SDK at a later start once it takes it, within its 48 hours; what stays different is in Migrating to 5.0 (f876a21)
* **sdk:** the earlier data methods behave as in 4.0.26 with the native module too — they send their own requests from JavaScript with the parameters they are given and resolve with the server's answer and its errors as before, only the device id, the session and the A/B group are the native SDK's — pinned by a parity test against 4.0.26's requests and results; apiDomain and appDomain reach the JavaScript requests too (c670894)
* **sdk:** the iOS module compiles on the old architecture without the codegen spec — PersonaClickNative.mm takes the spec, its conformance and getTurboModule only where the new architecture is on or the spec was generated, and is a plain event emitter otherwise, so the SDK runs in JavaScript there as the README says (cdce601)
* **sdk:** the popups of the native SDK's answers are shown by JavaScript as 4.0 showed its own — the native SDK draws none and hands each one over as the server sent it, so <SdkPopupOverlay> shows it, or the app's popupPresentationDelegate gets it, and it is reported shown through the native tracking; one that comes while JavaScript cannot hear it waits a minute for it (c8dd65a)
* **sdk:** the prediction's client_id is typed as the number API v3 sends (e7a6bfd)
* **sdk:** the push token 4.x kept in AsyncStorage goes to the native SDK on its start, unless the native SDK has it already — the app's push registration finds the kept token and sends nothing, so without this the native SDK never knew the shop's token, neither for getPushToken nor for its weekly resend (f122b69)
* **sdk:** the same answer gives the same models on Android and iOS — profile.get has an empty map for no custom properties, the server's [] too, profile.getOrders and its lines' products have null where a released model kept "" or 0 for none and taxFree false, a history message's campaignId is null for none and its statistics false, iOS reads an order product's discount as Android does and keeps its sales rate's shortest form — and the deprecated trackPurchase sends an attribution the two native purchases take differently, web_push_digest among them, as 4.0.26 sent it, through the native queue on both (e593b56)
* **sdk:** the SDK's Notifee background handler no longer replaces the app's — Notifee keeps one, so the SDK wraps notifee.onBackgroundEvent as it is imported and a handler the app sets afterwards runs beside the SDK's: both hear every event, the event's result is the app's, and the SDK's handling of its own notifications still runs when the app's fails (ddbbb91)
* **sdk:** track() keeps its place among the tracking calls made around it — every call of the native module takes its turn when the app makes it and is handed over once the calls before it were, so a track whose fields are still being built holds the tracking.*, setSource and namespace calls made after it instead of being overtaken by them, and a call that fails holds back none (1ab9424)
* **sdk:** tracking in the story viewer no longer gets in the way of a tap: a product tap no longer throws a TypeError before its link opens, and a failed click or view no longer leaves an unhandled rejection (5ac1291)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a native module brings a shop up on the native Android and iOS SDKs' new core and tells JavaScript its state, device id and session; nothing in the SDK's JavaScript uses it yet (8c8c082)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** a shop whose app names no stream runs as react-native on both platforms, as the contract has it — the native SDK starts it so, and the requests JavaScript still sends for it carry it, a registered shop and its push sent from JavaScript too; an app's own stream is kept, and without the native module the SDK sends what 4.x sent (8b03e27)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** on Android a tracking call settles once the native queue took the event, as on iOS: the module tracks through the bridges' tracking.queued of the Android SDK, pinned to its commit until v2.54.0, so an event the server refuses later no longer rejects it, and a tracking promise resolves with nothing on both platforms (cfebe5e)
* **sdk:** on iOS the notification history carries what it carries on Android — the module hands the answer's status and each message's channel, campaignId and statistics as Android's does, on the iOS SDK pinned to its revision until 3.41.0 — and the types say a message's fields are on both platforms and its statistics are booleans (5ba04f4)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** slider and agentSearch reach the native SDKs as their bridge-only raw sources — NamespaceArgs.sourceOf builds them with TrackingSource.fromWire on Android and TrackingSource(rawType:code:) on iOS, so an event's source, setSource and a purchase's recommendedBy go with slider and agent_search instead of being refused; the deprecated trackSource hands them to the native SDK and a start moves a stored one there, track sends them through the native tracking methods and trackPurchase through the native purchase (3679a3f)
* **sdk:** the instance has flush, release and deleteUserCredentials of the contract: release stops it for good and every later call rejects with notInitialized, deleteUserCredentials forgets the customer in the native SDK and in what JavaScript still keeps — its device id and session, the stored identity, the source, the push token's date, the recent searches — and the push token goes to the next device id; without the native module JavaScript does the same itself (d530f2c)
* **sdk:** the namespaces are typed for apps — sdk.products, sdk.search and the rest with the contract's models, the earlier methods marked deprecated with their replacements — and notifications.setPushToken reports the provider the token was registered with (b0f1077)
* **sdk:** the namespaces' models are the contract's — a field the contract always fills is typed without null in stories, sliders, loyalty, reviews, the search agent and the product counters, clientId of the purchase prediction is a string, an order's sums are strings and its line's product an OrderProduct whose fields may be null, Query, ColorFilter, SizeFilter and ProductCounterTriggers are named, loyalty's currentTime is HH:MM, and on both platforms stories.get gives null for the style a block does not set and the search agent an empty reason for a product without one (bdf1ff4)
* **sdk:** the native module calls every namespace of the native SDKs (Android 2.53.0, iOS 3.40.0) through typed methods and hands their models to JavaScript as maps with the contract's field names; nothing in the SDK's JavaScript uses them yet (ef80133)
* **sdk:** the native module flushes, releases and forgets a shop's customer on the native SDKs — flush, releaseShop and deleteUserCredentials take the shop and settle as the native methods do, and a released shop is no longer told to JavaScript; nothing in the SDK's JavaScript uses them yet (8fa9e55)
* **sdk:** the native module starts a shop through the native SDKs' bridge entry (Android 2.52.0, iOS 3.39.0) and hands over the A/B group JavaScript kept; the stored group follows the native one (6353277)
* **sdk:** the package is 5.0.0-0, so the merge's patch bump publishes 5.0.0 (401f444)
* **sdk:** the pushes match the contract — PushEvent is also the type of an event, delivered, opened, clicked or closed, PersonaClick.handlePush resolves with the shop the push went to or null and tracks nothing for a push without id and type, notifications.setPushToken takes hms on Android and refuses apns there as hms on iOS, and notifications.getHistory resolves with NotificationHistory, the server's status and the messages, an empty text of a message null on both platforms (bb55427)
* **sdk:** the rest of the contract closes in the bridge — notifications.setCallbacks and PersonaClick.setPushCallbacks hear each push the SDK handles as PushPayload once its event was accepted, once per event of a message, and onToken the tokens its own registration gets; getPushToken also knows the token the native SDK kept from an earlier start, read with the shop's snapshot; PersonaClick.setLogHandler hands the app the native SDKs' log messages as SdkLogMessage through the module's PersonaClickLog event; sendAdvertisingId reaches the native config; slider and agentSearch go to the module, which refuses them in NamespaceArgs.sourceOf until the native SDKs have them; an agent message without an id keeps a null one and a loyalty level without a code is none; Product, ProductCategory and ProductsListResponse are the contract's and 4.x's take the Legacy names; popupPresentationDelegate and the deprecated initPush are declared; the console log of requests comes only with debug and never carries the request's data, the push token or the /init answer (b4fa4a3)
* **sdk:** the root is the contract's — PersonaClick.instance and PersonaClick.register beside the released getInstance and registerShops, a lookup the app gets wrong throws a PersonaClickError of type unknownShop or ambiguousShop that the released UnknownShopIdError and AmbiguousShopError extend, initialize of a live shop returns it and keeps its configuration, the instance has shopId, deviceId and sessionId null while there is none, state and onStateChange, and PersonaClickConfig takes logLevel with debug as its deprecated form, deviceId, sendAdvertisingId, enableAutoPopupPresentation, needReInitialization and storageKey for the native SDK (777c2ea)
* **sdk:** tracking.purchase takes the contract's PurchaseTrackingRequest — the order and its PurchaseItem lines without quantity, the attribution as the call's source — and hands the native SDK, or the request sent from JavaScript, only the contract's fields with a warning about the others, while the deprecated trackPurchase takes 4.x's request as LegacyPurchaseTrackingRequest and sends it whole as before (8e0903e)
* **sdk:** TrackingSourceType has slider and agentSearch, as the contract has them — without the native module they are sent, with it an event or setSource with one is refused with invalidArgument before the module, since the native SDKs' TrackingSourceType has neither yet, and the earlier track with such a recommended_by goes through the native queue as it is (cd7011e)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **sdk:** with the native module a shop runs on the native SDK: its init, device id and session come from it, and tracking goes through its queue on disk — the contract's tracking namespace and the earlier track methods alike (bcb1e61)
* **sdk:** with the native module every namespace of the contract is sdk.<namespace>.<method> on the native SDK, tracking calls the native tracking methods instead of building its events, and the earlier methods delegate to the namespaces with the results they gave (a597a60)
* **sdk:** with the native module the push events and the token go to the native SDK — the events through the shop's queue once per message, with the A/B group and no session, the token by the week's rule with platform and push_provider as the platform has them — and a push of a shop not started in the process through its native push handling on Android; receiving stays in JavaScript and now installs its handlers before the permission and the token, tracks a dismissal as closed and a tap also when the app's callback takes it, keeps the push's own data in the notification it draws, reads src of a direct APNs push, and sets a background handler as the SDK is imported (08a1af6)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** design system tokens and base components (525e59d)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.26 (2026-11-12)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **sdk:** recommend, search and tracking send the device's A/B segment, as Android, iOS and the JS SDK do; a recommender block under an A/B test no longer answers an error (f6c1954)
* **sdk:** tracking in the story viewer no longer gets in the way of a tap: a product tap no longer throws a TypeError before its link opens, and a failed click or view no longer leaves an unhandled rejection (5ac1291)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** design system tokens and base components (525e59d)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.25 (2026-11-10)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **sdk:** recommend, search and tracking send the device's A/B segment, as Android, iOS and the JS SDK do; a recommender block under an A/B test no longer answers an error (f6c1954)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** design system tokens and base components (525e59d)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.24 (2026-11-09)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **request:** keep reserved characters in query values (85bdcbc)
* **sdk:** parsed products read numbers sent as strings (77d607b)
* **sdk:** product categories read the parent from parent_id (0044da9)
* **sdk:** product typings admit what the parser passes through (93aa732)
* **ui:** a popup link the host opened itself closes the popup without close, as a product does (c9f904b)
* **ui:** a request in flight can no longer lock a cache key (b2e2223)
* **ui:** badge text stays on one line (c8d2be3)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** carousel dots are off by default (0128338)
* **ui:** data widgets treat an SDK answer that is an error as a failure (799a313)
* **ui:** discount badge only for a positive discount (7e0e783)
* **ui:** filters keep the title and buttons in place while sections scroll (b5cf762)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** instant search treats an SDK answer that is an error as one (1097fef)
* **ui:** load state turns a throwing isEmpty or onChange into Error (bb88386)
* **ui:** long card prices put the old price above the price (44e1c49)
* **ui:** narrow list card moves the button under the price (e93002b)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** popups v3 keep to their design in a dark system theme — the consent checkbox takes the form's colors, kit blocks the theme of the popup's background (c953fbe)
* **ui:** request cache keys keep dates, maps, sets and separators apart (c2c6e46)
* **ui:** result count stays hidden until the first page answers (fc38a73)
* **ui:** search results fall back to default error and Retry texts (407e0dd)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** SearchResultsScreen drops answers that arrive after unmount (37e455b)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories V2 global API v3 host applies, no stuck pauses in the viewer (f71481e)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** text block of stories V2 stays between the header and the buttons, like a poll (6e9ad77)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** enableAutoPopupPresentation — off, the SDK shows no popups of its own (server ones and popups v3 of triggers); may be changed at any time (e3c93be)
* **sdk:** getCategory params typed, price and sorting included (feea30f)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** parsed products carry deeplinkAndroid and discount fields (ae447ee)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** products list keeps the categories of the answer (106f9bc)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **sdk:** typings for getProductInfo and getProductsList (160026c)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** category screen on the core shared with search results (8ac2488)
* **ui:** data-bound recommender block over the products block (033e802)
* **ui:** design system tokens and base components (525e59d)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** filter values show their title and product count (d05c8da)
* **ui:** in-app popup component (3ceac52)
* **ui:** in-memory request cache for the data widgets (b6d7688)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** internal load state for the data widgets with retry (1b32d00)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** one mapper from API product to the kit product (224a8b8)
* **ui:** polls on stories V2 slides over API v3 (d7c0d0c)
* **ui:** popups v3 — native rendering of the new popup builder's designs (a0402a0)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** products block without a title row, showRating passed on (338cbc7)
* **ui:** recommender card button sets the dynamic source too (c8a19c6)
* **ui:** result screens show the ten most common facets first (fef630f)
* **ui:** search results show an error with Retry (279ed8f)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** share link opens the shared slide, product campaigns too (5ded24f)
* **ui:** showRating flag, off by default on SearchResultsScreen (8363583)
* **ui:** stories polls restyled to the reference — frosted card, lettered options, results header and vote count (210123a)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories V2 share button and opening a campaign by link over API v3 (d2861c0)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** the UI kit opens to apps at @personaclick/react-native-sdk/ui; popups v3 and stories over API v3 move behind their own internal/v3 entry (8a0f0fd)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.23 (2026-10-21)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **request:** keep reserved characters in query values (85bdcbc)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** stories v2 crosses out the regular price only above the promo price (fdbaca1)
* **ui:** stories v2 drop repeated story ids (ffb7403)
* **ui:** stories v2 follow the shared rules (f039d41)
* **ui:** stories v2 long promo code shrinks instead of squeezing the price (fabe665)
* **ui:** stories v2 media slides are the ones with a background (297e144)
* **ui:** stories v2 open pages inside the open viewer, pause without a viewer is a no-op (7f76074)
* **ui:** stories v2 product card shows the promo code of the slide's text block (e6307e4)
* **ui:** stories v2 product picture no longer opens the product (849c6bf)
* **ui:** stories v2 product picture tap opens the product (61a23a8)
* **ui:** stories v2 promo price crosses oldprice only above the regular price (53e9773)
* **ui:** stories v2 readiness and video retry timers freeze in background (c9f2d77)
* **ui:** stories v2 restart keeps the media and seeks the video to 0 (3757659)
* **ui:** stories v2 show() reports an empty block and starts an unknown story id at the first (05e9c17)
* **ui:** stories v2 taps outside the open sheet only close it (6aaf333)
* **ui:** stories v2 viewed ring and centred products toggle (79aac99)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* overlay layers in SdkPopupOverlay and an ambiguous-shop check for widgets (8100a75)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** built-in stories icons when renderIcon is absent (787e423)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** design system tokens and base components (525e59d)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** in-app popup component (3ceac52)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** stories tokens, speaker and large angle icons, colour scheme override (2853311)
* **ui:** stories v2 components (a886edc)
* **ui:** stories v2 gif slides last at least one loop (a763444)
* **ui:** stories v2 optional clipboard, volume and safe-area modules (3f0a973)
* **ui:** stories v2 typings follow the shared API names (03bdbcc)
* **ui:** stories v2 viewer and widget (364807c)
* **ui:** stories v2 viewer on the state machine: fitted media, video timing, retry, sound, gestures (e69f9dd)
* **ui:** stories v2 viewer state machine and shared-rule mapping (5b891c2)
* **ui:** stories v2 widget keeps seen slides per shop, tracks the stories source and opens programmatically (449f9de)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.22 (2026-10-20)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **request:** keep reserved characters in query values (85bdcbc)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** popup picture shown whole, cross on a card-coloured disc (d4d668f)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** design system tokens and base components (525e59d)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** in-app popup component (3ceac52)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.21 (2026-10-13)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* a failed init no longer leaves SDK calls hanging, init is retried (78e7816)
* a refused init stops the shop's requests for the session (c2515f3)
* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* axios 0.34.0 for GHSA-x97p-jq2g-jp4f (a267f81)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)
* init waits for the network, retries only transient failures, a refusal is final (40fb344)
* **request:** keep reserved characters in query values (85bdcbc)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** design system tokens and base components (525e59d)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** in-app popup component (3ceac52)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.20 (2026-09-30)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)
* **request:** keep reserved characters in query values (85bdcbc)
* **ui:** cards in a row share a baseline, loader replaces count and load more (1769a51)
* **ui:** follow the design file — button radii, LG height, input fill, loader slot (286df2b), closes #F2F2F2
* **ui:** in-app popup cross, buttons and shadow as in the finished design (168b864)
* **ui:** instant search clear cross clears the query (431ce56)
* **ui:** search results show "no results" only when there are none (da034d0)
* **ui:** tokens follow the design file's variables again (96a5879), closes #F2F2F2 #0D0D0 #1A1A1 #0D0D0


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** a popup with no known position comes out fullscreen (4099996)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)
* **ui:** card press, product press passthrough, title button toggles (9a5154c)
* **ui:** design system tokens and base components (525e59d)
* **ui:** empty state in the catalogue (e107a01)
* **ui:** in-app popup component (3ceac52)
* **ui:** instant search and filters screens, text link (1ccc794)
* **ui:** instant search field and search results screen bound to the SDK (a069588)
* **ui:** move the design system off the package root to internal/ui (477cc3f)
* **ui:** price bounds as placeholders in the search filters (93418e9)
* **ui:** product card follows the image aspect, carousel old price 16/24 (47c9140)
* **ui:** product card, product image and favorites badge (d62caf0), closes #E51919
* **ui:** product lists and recommender block (1b45599)
* **ui:** search suggestions and catalogue screen, plus the arrow-rotate-cw icon (673f568)
* **ui:** theme provider so a host can rebrand the design system (6ee13d2)
* **ui:** toast and loyalty card (629900c)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.19 (2026-09-03)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** send gift_package on purchase (dfeaa23)
* **sdk:** sid token generation (4a34846)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.18 (2026-08-17)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **deps:** bump axios to 0.33.0 (de5d23b)
* **deps:** widen firebase peer range to support host v24 (7aababe)
* **gcm:** message variability (544eb08)


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* **push:** single process-wide router that routes pushes by shop_id (5c0d88d)
* **rn:** multi-instance push routing, per-shop identity, demo + E2E (10e1641)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** partition per-shop UI state — stories-viewed and popup overlay (4b73088)
* **sdk:** public multi-instance facade and push handoff (0f0d3bb)
* **sdk:** registry and pure resolvers, register each instance by shop_id (0bd3c18)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.17 (2026-07-17)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)
* **stories:** StoriesList opens the built-in StoryViewer itself (696e78e)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.16 (2026-07-16)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)
* **stories:** expose StoriesList/StoryViewer via /stories subpath (3b7bf5d)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.15 (2026-06-26)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* add product counters, category and collection methods; parse profile response (dc7e886)
* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.14 (2026-06-22)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.13 (2026-06-17)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.12 (2026-05-13)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.11 (2026-04-27)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.10 (2026-04-22)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.9 (2026-04-22)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## Unreleased

### Features

* **sdk:** strict purchase tracking — `trackPurchase(request)` with typed `PurchaseTrackingRequest` / `PurchaseItemRequest` (camelCase API, snake_case only on the wire). Client-side validation; `tax_free` is sent only when `isTaxFree` is `true`; optional keys are omitted when unset. Demo app and Detox harness: `trackPurchase_minimal` / `trackPurchase_full`.

### Deprecations

* **sdk:** `track('purchase', …)` — use `trackPurchase` instead; the legacy path logs a one-time migration warning.

### Migration

Replace legacy `track('purchase', data)` with `trackPurchase({ orderId, orderPrice, items })` where each item has required `id`, `amount` (integer > 0), and `price` (finite number). Map `data.order` → `orderId`, `data.order_price` → `orderPrice`, and `data.products` → `items` (ensure each product supplies `amount` and `price`; the old `products`/`quantity`-only shape is not equivalent to the strict contract).

## 4.0.8 (2026-04-15)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.7 (2026-04-09)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.6 (2026-02-24)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.5 (2026-02-04)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.4 (2026-01-28)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.3 (2026-01-23)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* add .js extensions to ESM imports in tests and mock native modules (41317ad)
* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.2 (2025-12-09)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 4.0.1 (2025-10-27)


* [DEV-359] feat!(main): support expo apps, rm native module. Kudos https://github.com/ahmetkuslular (dc9762c)


### Bug Fixes

* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)


### BREAKING CHANGES

* rm react-native-device-info, dynamically import if
needed



## 3.1.3 (2025-08-22)


### Bug Fixes

* **gcm:** message variability (544eb08)


### Features

* **common:** bump version (ce7e70d)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** in-app push notifications (#51) (6fa0296)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)



## 3.1.2 (2025-08-22)


### Bug Fixes

* **gcm:** message variability (544eb08)
* **sdk:** sid logic (#43) (570c075)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add excluded_merchants property to search types (#46) (0912cee)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* check image_url (#44) (0cfcfab)
* **common:** bump version (ce7e70d)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** include types for exclude_brands (#50) (cd1d301)
* **sdk:** remove notifee (71e7e79)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 3.1.1 (2025-08-22)


### Bug Fixes

* **gcm:** message variability (544eb08)
* **sdk:** sid logic (#43) (570c075)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add excluded_merchants property to search types (#46) (0912cee)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* check image_url (#44) (0cfcfab)
* **common:** bump version (ce7e70d)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** bump device-info (1d1f10e)
* **sdk:** getToken to use correct token (d07df14)
* **sdk:** remove notifee (71e7e79)
* **sdk:** rm jest (d0cce5d)
* **sdk:** sid token generation (4a34846)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 3.0.1 (2025-08-20)


### Bug Fixes

* **gcm:** message variability (544eb08)
* **sdk:** sid logic (#43) (570c075)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add excluded_merchants property to search types (#46) (0912cee)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* check image_url (#44) (0cfcfab)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** remove notifee (71e7e79)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 2.0.6 (2025-06-18)


### Bug Fixes

* **gcm:** message variability (544eb08)
* **sdk:** sid logic (#43) (570c075)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add excluded_merchants property to search types (#46) (0912cee)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* check image_url (#44) (0cfcfab)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** remove notifee (71e7e79)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 2.0.5 (2024-12-26)


### Bug Fixes

* **sdk:** sid logic (#43) (570c075)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add excluded_merchants property to search types (#46) (0912cee)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* check image_url (#44) (0cfcfab)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** remove notifee (71e7e79)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 2.0.4 (2024-12-11)


### Bug Fixes

* **sdk:** sid logic (#43) (570c075)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* check image_url (#44) (0cfcfab)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** remove notifee (71e7e79)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 2.0.3 (2024-12-05)


### Bug Fixes

* **sdk:** sid logic (#43) (570c075)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* check image_url (#44) (0cfcfab)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** remove notifee (71e7e79)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 2.0.2 (2024-11-22)


### Bug Fixes

* **sdk:** sid logic (#43) (570c075)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** remove notifee (71e7e79)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 2.0.1 (2024-11-05)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** remove notifee (71e7e79)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 1.8.3 (2024-10-29)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** remove notifee (71e7e79)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 1.8.2 (2024-10-21)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add blank search method (#40) (ff10756)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** remove notifee (71e7e79)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 1.8.1 (2024-08-14)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** remove notifee (71e7e79)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 1.7.4 (2024-07-31)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* **sdk:** track mobile pushes (eadf5f4)
* swap auto-changelog for standard-changelog (ec88b46)



## 1.7.3 (2024-07-17)


### Features

* add array to track wish request (da7bc28)
* add autoSendPushToken argument (2826b68)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add date check (a9b7069)
* add function to send token after app initialization (7a7bd29)
* add functions to get and push token sent date in storage (75e5ce0)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* add types (ffec1d5)
* add types to functions (1cf1b75)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* check application initialization (152e928)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* swap auto-changelog for standard-changelog (ec88b46)



## 1.7.2 (2024-05-29)


### Features

* add array to track wish request (da7bc28)
* add cart method (7a0dd8b)
* add custom properties to track purchase request (d58f5af)
* add new action step to identify base commit in master (95930a9)
* add persona-synchronization.yaml (17ddf01)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* swap auto-changelog for standard-changelog (ec88b46)



## 1.7.1 (2024-05-09)


### Features

* add array to track wish request (da7bc28)
* add custom properties to track purchase request (d58f5af)
* add persona-synchronization.yaml (17ddf01)
* BREAKING CHANGE use @notifee/react-native for requesting alarm permissions (0e23088)



## 1.6.33 (2024-04-23)


### Features

* add new action step to identify base commit in master (95930a9)
* connect sdk to dev app (48788fa)
* move to sdk (85a1e1e)
* swap auto-changelog for standard-changelog (ec88b46)

#### 1.6.31

- Chore: test app config `#6`
- Feat: add react native sdk `#2`
- Feat: application for local development `#1`
- Fix: click event `#5`
- Feat: auto generating changelog on publish `#4`
- fix/click-notification-code `#2`
- Fix/push notification `#1`

<!-- auto-changelog-above -->
#### 1.5.7 (May 12, 2022)
##### Changes
* add Trigger subscription methods
* add debug log
* upd mobile push tracking

#### 1.5.6 (Feb 15, 2022)
##### Changes

* Update the event tracking to json format

##### Documentation Changes

* Update README.md
