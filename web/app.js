(function () {
  'use strict';

  var words = {
    skip: ['Skip to content','К содержимому','Saltar al contenido'],
    nav: ['Main navigation','Основная навигация','Navegación principal'],
    local: ['Local journal','Личный дневник','Diario local'],
    sessions: ['Sessions','Тренировки','Sesiones'],
    sync: ['Sync','Синхронизация','Sincronizar'],
    trends: ['Trends','Динамика','Tendencias'],
    data: ['Data','Данные','Datos'],
    sessionIntro: ['Your time on court, session by session.','Ваши тренировки на корте в хронологическом порядке.','Tu actividad en pista, sesión a sesión.'],
    sessionsCount: ['Sessions','Тренировки','Sesiones'],
    historyFilterTotals: ['For this filter','По текущему фильтру','Con este filtro'],
    shownRecords: ['Recordings','Записи','Grabaciones'],
    shots: ['Shots','Удары','Golpes'],
    courtTime: ['Session time','Время тренировок','Tiempo de sesión'],
    all: ['All','Все','Todas'],
    hits: ['With shots','С ударами','Con golpes'],
    emptyFilter: ['Without shots','Без ударов','Sin golpes'],
    idleHistory: ['Recordings without events','Записи без событий','Grabaciones sin eventos'],
    idleHistoryHelp: ['Open Without shots to view or delete these recordings.','Выберите «Без ударов», чтобы просмотреть или удалить эти записи.','Selecciona «Sin golpes» para ver o eliminar estas grabaciones.'],
    favorites: ['Favorites','Избранное','Favoritas'],
    favorite: ['Add to favorites','Добавить в избранное','Añadir a favoritas'],
    unfavorite: ['Remove from favorites','Убрать из избранного','Quitar de favoritas'],
    dates: ['Dates','Даты','Fechas'],
    from: ['From','С','Desde'],
    until: ['Through','По','Hasta'],
    reset: ['Reset filters','Сбросить фильтры','Restablecer filtros'],
    invalidRange: ['The end date must be on or after the start date.','Конечная дата должна быть не раньше начальной.','La fecha final debe ser igual o posterior a la inicial.'],
    filtered: ['Sessions shown','Тренировки на экране','Sesiones visibles'],
    select: ['Select','Выбрать','Seleccionar'],
    done: ['Done','Готово','Listo'],
    selectShown: ['Select shown','Выбрать видимые','Seleccionar visibles'],
    clearSelection: ['Clear selection','Снять выделение','Quitar selección'],
    selected: ['Selected {n}','Выбрано {n}','Selección: {n}'],
    delete: ['Delete','Удалить','Eliminar'],
    deleteTitle: ['Delete selected sessions?','Удалить выбранные тренировки?','¿Eliminar las sesiones seleccionadas?'],
    deleteBody: ['This removes {n} sessions and their saved records from this journal. A previously exported backup can restore them.','Из дневника будут удалены выбранные тренировки ({n}) вместе с их записями. Восстановить их можно из ранее сохранённой копии.','Se eliminarán del diario las sesiones seleccionadas ({n}) con sus registros. Podrás recuperarlas con una copia anterior.'],
    deleted: ['Sessions removed: {n}.','Удалено тренировок: {n}.','Sesiones eliminadas: {n}.'],
    cancel: ['Cancel','Отмена','Cancelar'],
    close: ['Close','Закрыть','Cerrar'],
    noSessions: ['Your journal is ready','Дневник готов к работе','Tu diario está listo'],
    noSessionsBody: ['Import a PLAY log or restore a journal backup to see your first session here.','Импортируйте файл PLAY или восстановите резервную копию, чтобы здесь появилась первая тренировка.','Importa un archivo PLAY o restaura una copia del diario para ver aquí tu primera sesión.'],
    importFirst: ['Import a session','Импортировать тренировку','Importar una sesión'],
    noneFound: ['No matching sessions','Подходящих тренировок нет','Ninguna sesión coincide'],
    noneFoundBody: ['Try another filter or widen the date range.','Смените фильтр или расширьте диапазон дат.','Prueba otro filtro o amplía el intervalo de fechas.'],
    unknownDate: ['Date unknown','Дата неизвестна','Fecha desconocida'],
    unknownTime: ['Time unknown','Время неизвестно','Hora desconocida'],
    timeOnly: ['Recorded clock time {time}','Время на устройстве {time}','Hora registrada {time}'],
    unknown: ['Unknown','Неизвестно','Desconocido'],
    duration: ['Duration','Длительность','Duración'],
    fromSessions: ['Sessions with a reading: {n} / {total}','Тренировки с данными: {n} из {total}','Sesiones con datos: {n} de {total}'],
    min: ['min','мин','min'],
    hr: ['h','ч','h'],
    sec: ['s','с','s'],
    detail: ['Session report','Отчёт о тренировке','Informe de la sesión'],
    back: ['Sessions','К тренировкам','Sesiones'],
    overview: ['Overview','Обзор','Resumen'],
    impact: ['Impact','Карта','Impacto'],
    spin: ['Spin','Вращение','Efecto'],
    serves: ['Serves','Подачи','Saques'],
    flow: ['Flow','Ход игры','Secuencia'],
    reportTabs: ['Report sections','Разделы отчёта','Secciones del informe'],
    edit: ['Edit session','Изменить тренировку','Editar sesión'],
    missing: ['Session unavailable','Тренировка недоступна','Sesión no disponible'],
    missingBody: ['This session may have been removed from the journal.','Возможно, эту тренировку удалили из дневника.','Puede que esta sesión se haya eliminado del diario.'],
    training: ['Training','Тренировка','Entrenamiento'],
    match: ['Match','Матч','Partido'],
    unspecified: ['Unspecified','Не указано','Sin especificar'],
    sessionType: ['Session type','Тип тренировки','Tipo de sesión'],
    localStart: ['Start in local time','Начало по местному времени','Inicio en hora local'],
    notes: ['Personal notes','Личные заметки','Notas personales'],
    notesHint: ['What would you like to remember?','Что вы хотите запомнить?','¿Qué quieres recordar?'],
    score: ['Match score','Счёт матча','Marcador del partido'],
    set: ['Set {n}','Сет {n}','Set {n}'],
    us: ['Your side','Ваша сторона','Tu lado'],
    them: ['Other side','Соперники','Rivales'],
    players: ['Players for this set','Игроки этого сета','Jugadores de este set'],
    partner: ['Your partner','Ваш партнёр','Tu pareja'],
    opponent: ['Opponent','Соперник','Rival'],
    opponent2: ['Second opponent','Второй соперник','Segundo rival'],
    addSet: ['Add set','Добавить сет','Añadir set'],
    removeSet: ['Remove set','Удалить сет','Eliminar set'],
    save: ['Save changes','Сохранить','Guardar cambios'],
    saved: ['Session updated.','Тренировка обновлена.','Sesión actualizada.'],
    scoreError: ['Enter a whole set score from 0 to {max}.','Введите счёт сета целым числом от 0 до {max}.','Indica un marcador entero de 0 a {max}.'],
    dateError: ['Choose a valid local date and time or leave the field empty.','Выберите местную дату и время или оставьте поле пустым.','Elige una fecha y hora locales válidas o deja el campo vacío.'],
    discardTitle: ['Discard unsaved changes?','Отменить несохранённые изменения?','¿Descartar los cambios sin guardar?'],
    discard: ['Discard changes','Отменить изменения','Descartar cambios'],
    recorded: ['Detailed strokes','Ударов с записью','Golpes detallados'],
    types: ['Shot breakdown','Распределение ударов','Distribución de golpes'],
    forehand: ['Forehand','Форхенд','Derecha'],
    backhand: ['Backhand','Бэкхенд','Revés'],
    serve: ['Serve','Подача','Saque'],
    volley: ['Volley','Удар с лёта','Volea'],
    smash: ['Smash','Смэш','Remate'],
    unclassified: ['Unclassified','Без классификации','Sin clasificar'],
    power: ['Mean power','Средняя мощность','Potencia media'],
    speed: ['Mean speed','Средняя скорость','Velocidad media'],
    spinMean: ['Mean spin','Среднее вращение','Efecto medio'],
    sample: ['Readings: {n}','Измерений: {n}','Mediciones: {n}'],
    cadence: ['Shots per minute','Ударов в минуту','Golpes por minuto'],
    wholeSession: ['Over the full recorded duration','За всё время тренировки','Durante toda la sesión'],
    weightedPace: ['Shots ÷ full duration in {n} timed sessions','Удары ÷ время тренировок с данными ({n})','Golpes ÷ duración de {n} sesiones con datos'],
    perMinute: ['/ min','/ мин','/ min'],
    piq: ['Archived PIQ score','Архивная оценка PIQ','Puntuación PIQ archivada'],
    readings: ['Stroke measurements','Параметры ударов','Mediciones de golpes'],
    breakdown: ['Count and share','Число и доля','Cantidad y proporción'],
    measuredCount: ['Classified: {n} of {total} detailed strokes. Shares use the {n} classified strokes.','Классифицировано ударов: {n} из {total} записанных. Доли посчитаны от {n} классифицированных ударов.','Clasificados: {n} de {total} golpes detallados. Los porcentajes se calculan sobre esos {n}.'],
    detailMissing: ['This session has no individual stroke records. Available session totals are shown in Overview.','В этой тренировке нет записей отдельных ударов. Доступные итоговые показатели находятся в обзоре.','Esta sesión no contiene registros de golpes individuales. Los totales disponibles aparecen en Resumen.'],
    noField: ['No readings for this selection.','Для этого набора нет показаний.','No hay mediciones para esta selección.'],
    allStrokes: ['All strokes','Все удары','Todos los golpes'],
    strokeFilter: ['Stroke type','Тип удара','Tipo de golpe'],
    zoneMap: ['Impact map','Карта попаданий','Mapa de impactos'],
    zones: ['Impact zones','Зоны попаданий','Zonas de impacto'],
    head: ['To head','К голове','Hacia la cabeza'],
    center: ['Center','Центр','Centro'],
    handle: ['To handle','К ручке','Hacia el mango'],
    left: ['Left','Слева','Izquierda'],
    right: ['Right','Справа','Derecha'],
    zoneHint:['The racket is viewed from the player’s side.','Ракетка показана со стороны игрока.','La raqueta se muestra desde el lado del jugador.'],
    hand: ['Playing hand','Играющая рука','Mano de juego'],
    rightHand: ['Right-handed','Правая','Diestro'],
    leftHand: ['Left-handed','Левая','Zurdo'],
    spins: ['Recorded spin types','Типы вращения','Tipos de efecto registrados'],
    flat: ['Flat','Плоский','Plano'],
    slice: ['Slice','Слайс','Cortado'],
    topspin: ['Topspin','Топспин','Liftado'],
    withSpin: ['Spin, direction unknown','С вращением, направление неизвестно','Con efecto, dirección desconocida'],
    serveTotal: ['Recorded serves','Записано подач','Saques registrados'],
    maxSpeed: ['Highest speed','Макс. скорость','Velocidad máxima'],
    serveHelp: ['First and second attempts are combined because the stroke records do not distinguish them.','Первая и вторая подачи учтены вместе: в записях ударов нет номера попытки.','El primer y el segundo saque se cuentan juntos porque los registros no indican el intento.'],
    noServes: ['None of the detailed strokes are identified as serves.','Среди записанных ударов нет ударов, отмеченных как подача.','Ningún golpe detallado está identificado como saque.'],
    serveSpin: ['Spin on serves','Вращение подач','Efecto en los saques'],
    flowTitle: ['Stroke sequence','Последовательность ударов','Secuencia de golpes'],
    flowHelp: ['Stroke order follows the file. Times are elapsed from the start when recorded.','Порядок ударов взят из файла. При наличии показаний указано время от начала тренировки.','Los golpes siguen el orden del archivo. Cuando se registra, se muestra el tiempo desde el inicio.'],
    flowRows: ['Strokes {a}–{b} of {n}','Удары {a}–{b} из {n}','Golpes {a}–{b} de {n}'],
    previous: ['Previous','Назад','Anterior'],
    next: ['Next','Далее','Siguiente'],
    markers: ['Marker records','Записи-маркеры','Registros de marcador'],
    unknownRows: ['Unclassified records','Неопознанные записи','Registros sin clasificar'],
    wireRows: ['Source records','Записи в источнике','Registros de origen'],
    fileRecords: ['Source file','Исходный файл','Archivo de origen'],
    syncIntro: ['Bring recordings into your private journal.','Добавьте записи в свой личный дневник.','Añade grabaciones a tu diario privado.'],
    playImport: ['Import PLAY files','Импорт файлов PLAY','Importar archivos PLAY'],
    playHelp: ['Choose one or more .bin recordings from your device or a folder you copied. The journal reads the files and retains their originals in backups.','Выберите один или несколько файлов .bin с устройства или из скопированной папки. Исходные данные сохранятся в резервных копиях дневника.','Elige uno o más archivos .bin del dispositivo o de una carpeta copiada. El diario conserva los originales en las copias de seguridad.'],
    choosePlay: ['Choose .bin files','Выбрать файлы .bin','Elegir archivos .bin'],
    device: ['Device','Устройство','Dispositivo'],
    live: ['Direct sensor transfer','Прямая передача с датчика','Transferencia directa del sensor'],
    livePending: ['Direct Bluetooth transfer for {device} is awaiting validation. You can restore its saved sessions from a journal backup.','Прямая передача по Bluetooth для {device} ожидает проверки. Сохранённые тренировки можно восстановить из резервной копии дневника.','La transferencia Bluetooth directa de {device} está pendiente de validación. Puedes restaurar las sesiones guardadas desde una copia del diario.'],
    popRestore: ['Restore POP sessions','Восстановление тренировок POP','Restaurar sesiones POP'],
    popHelp: ['Choose a journal backup containing your POP sessions. Any stored scores, readings and notes travel with the sessions.','Выберите копию дневника с тренировками POP. Вместе с ними сохраняются записанные оценки, измерения и заметки.','Elige una copia del diario que contenga sesiones POP. Se conservan las puntuaciones, mediciones y notas que incluya.'],
    goData: ['Open backup tools','Открыть резервные копии','Abrir copias de seguridad'],
    importStatus: ['Import results','Результаты импорта','Resultado de la importación'],
    processing: ['Reading file {n} of {total}: {name}','Чтение файла {n} из {total}: {name}','Leyendo el archivo {n} de {total}: {name}'],
    importTotals: ['Added {added} · already in journal {merged} · failed {failed}','Добавлено: {added} · уже в дневнике: {merged} · ошибок: {failed}','Añadidas: {added} · ya en el diario: {merged} · errores: {failed}'],
    trendIntro: ['Compare recorded sessions and the measurements behind them.','Сравнивайте тренировки по записанным измерениям.','Compara tus sesiones y las mediciones registradas.'],
    last5: ['Last 5','Последние 5','Últimas 5'],
    last10: ['Last 10','Последние 10','Últimas 10'],
    days28: ['28 days','28 дней','28 días'],
    ending: ['Window ending','Конец периода','Fin del período'],
    latest: ['Latest session','Последняя тренировка','Última sesión'],
    today: ['Today','Сегодня','Hoy'],
    ranked: ['Most recent dated sessions: {n}.','Последние тренировки с известной датой: {n}.','Sesiones recientes con fecha: {n}.'],
    window: ['Local dates: {first} – {last}.','Местные даты: {first} – {last}.','Fechas locales: {first} – {last}.'],
    noDates: ['No dated sessions. Add a start time in the session editor to include a session here.','Нет тренировок с датой. Укажите начало в редакторе тренировки, чтобы включить его в расчёт.','No hay sesiones con fecha. Añade la hora de inicio en el editor para incluir una sesión aquí.'],
    skippedDates: ['Sessions without a usable date: {n}.','Тренировок без известной даты: {n}.','Sesiones sin fecha utilizable: {n}.'],
    averages: ['Weighted measurements','Средние по измерениям','Mediciones ponderadas'],
    weighted: ['Each recorded stroke measurement has equal weight. Missing readings are excluded from its average.','Каждое измерение удара имеет одинаковый вес. Пропущенные значения исключены из соответствующего среднего.','Cada medición de golpe tiene el mismo peso. El promedio de cada medida excluye los datos ausentes.'],
    activityTitle: ['Activity calendar','Календарь тренировок','Calendario de actividad'],
    calendarHelp: ['Select a day to see its session and shot totals.','Выберите день, чтобы увидеть количество тренировок и ударов.','Selecciona un día para consultar sus sesiones y golpes.'],
    dayLine: ['{date} · sessions: {sessions} · shots: {shots}','{date} · тренировок: {sessions} · ударов: {shots}','{date} · sesiones: {sessions} · golpes: {shots}'],
    trendSessions: ['Sessions in this period','Тренировки за период','Sesiones del período'],
    noPeriod: ['No sessions in this period.','За этот период тренировок нет.','No hay sesiones en este período.'],
    dataIntro: ['Manage backups, preferences and local storage.','Резервные копии, параметры и локальное хранилище.','Gestiona las copias, los ajustes y el almacenamiento local.'],
    backups: ['Journal backups','Резервные копии дневника','Copias del diario'],
    backupHelp: ['A JSON backup includes sessions, saved source files, scores and notes. Store it privately to move or recover your journal.','Копия JSON содержит тренировки, сохранённые исходные файлы, счёт и заметки. Храните её в личной папке для переноса или восстановления дневника.','La copia JSON incluye sesiones, archivos de origen guardados, marcadores y notas. Guárdala en un lugar privado para trasladar o recuperar tu diario.'],
    export: ['Export backup','Экспортировать копию','Exportar copia'],
    chooseBackup: ['Restore from JSON','Восстановить из JSON','Restaurar desde JSON'],
    restoreTitle: ['Restore journal backup?','Восстановить резервную копию?','¿Restaurar una copia del diario?'],
    restoreBody: ['This file contains {n} sessions. Existing sessions keep their saved favorites, scores and notes when records match.','Тренировок в файле: {n}. При совпадении записей дневник сохранит имеющиеся отметки, счёт и заметки.','El archivo contiene {n} sesiones. Las sesiones coincidentes conservan sus favoritos, marcadores y notas guardados.'],
    restore: ['Restore sessions','Восстановить тренировки','Restaurar sesiones'],
    restored: ['Restored. Added {added}; already in journal {merged}.','Восстановлено. Добавлено: {added}, уже в дневнике: {merged}.','Restauración completa. Añadidas: {added}, ya en el diario: {merged}.'],
    backupStarted: ['Backup download started. Keep the downloaded JSON file for recovery.','Скачивание копии начато. Сохраните загруженный файл JSON для восстановления.','Se inició la descarga. Conserva el archivo JSON para recuperar el diario.'],
    saveDialog: ['Choose a location in the system dialog to save the backup.','Выберите место сохранения копии в системном окне.','Elige la ubicación de la copia en el diálogo del sistema.'],
    nativeSaved: ['Backup saved.','Копия сохранена.','Copia guardada.'],
    nativeCancelled: ['Saving cancelled.','Сохранение отменено.','Guardado cancelado.'],
    nativeExportFailed: ['Could not finish saving the backup. Choose another destination and try again.','Не удалось записать копию полностью. Выберите другое место и повторите сохранение.','No se pudo guardar la copia completa. Elige otro destino y vuelve a intentarlo.'],
    nativeRestoring: ['Restoring the journal…','Восстанавливаем журнал…','Restaurando el diario…'],
    nativeRestoreFailed: ['Could not restore this file. Check that it is a complete journal backup.','Не удалось восстановить файл. Проверьте, что это полная копия журнала.','No se pudo restaurar el archivo. Comprueba que sea una copia completa del diario.'],
    restoreSkipped: ['Skipped {n}.','Пропущено {n}.','Omitidas {n}.'],
    legacy: ['Restore an Android journal','Восстановить дневник Android','Restaurar un diario de Android'],
    legacyHelp: ['Select an older SQLite journal from storage to import its sessions.','Выберите прежний дневник SQLite в хранилище для импорта тренировок.','Selecciona un diario SQLite anterior en el almacenamiento para importar sus sesiones.'],
    chooseLegacy: ['Choose SQLite journal','Выбрать дневник SQLite','Elegir diario SQLite'],
    settings: ['Preferences','Параметры','Preferencias'],
    language: ['Language','Язык','Idioma'],
    units: ['Speed units','Единицы скорости','Unidades de velocidad'],
    autoUnits: ['Regional default ({unit})','По региону ({unit})','Según la región ({unit})'],
    kmh: ['km/h','км/ч','km/h'],
    mph: ['mph','мили/ч','mi/h'],
    storage: ['Local storage','Локальное хранилище','Almacenamiento local'],
    storedWeb: ['Sessions are saved in this browser on this device. Use the same browser and file location to reopen your journal. Export a backup before clearing browser data.','Тренировки сохраняются в этом браузере на этом устройстве. Открывайте дневник тем же браузером из того же места. Перед очисткой данных браузера экспортируйте копию.','Las sesiones se guardan en este navegador y dispositivo. Abre el diario con el mismo navegador y desde la misma ubicación. Exporta una copia antes de borrar los datos del navegador.'],
    storedNative: ['Sessions are saved in the app’s private database on this device. Export a backup before clearing app data or uninstalling.','Тренировки хранятся в закрытой базе приложения на этом устройстве. Перед очисткой данных или удалением приложения экспортируйте копию.','Las sesiones se guardan en la base de datos privada de la aplicación en este dispositivo. Exporta una copia antes de borrar sus datos o desinstalarla.'],
    about: ['About Tennis Trace','О Tennis Trace','Acerca de Tennis Trace'],
    aboutNotice: ['Tennis Trace is an independent, non-commercial project for keeping a personal tennis journal.','Tennis Trace — независимый некоммерческий проект для ведения личного теннисного дневника.','Tennis Trace es un proyecto independiente y sin ánimo de lucro para llevar un diario personal de tenis.'],
    project: ['Project website ↗','Страница проекта ↗','Página del proyecto ↗'],
    feedback: ['Feedback','Обратная связь','Comentarios'],
    feedbackPrivate: ['Send feedback with optional files. Tally asks for a reply email. No sign-in needed.','К отзыву можно прикрепить файлы. В форме Tally понадобится почта для ответа. Вход не требуется.','Puedes adjuntar archivos. Tally pide un correo para responder. No hace falta iniciar sesión.'],
    feedbackForm: ['Open feedback form ↗','Открыть форму ↗','Abrir formulario ↗'],
    feedbackPublic: ['Discuss on GitHub ↗','Обсудить на GitHub ↗','Comentar en GitHub ↗'],
    publicIssue: ['GitHub is public. Omit personal details and backups.','На GitHub отзыв виден всем. Не публикуйте личные данные и копии журнала.','GitHub es público. Omite datos personales y copias de seguridad.'],
    shortDiagnostics: ['Include diagnostics','Приложить диагностику','Adjuntar diagnóstico'],
    copySummary: ['Copy summary','Скопировать сводку','Copiar resumen'],
    feedbackSummary: ['Opening the form sends this summary to Tally in the link. It may stay in your browser history. No sessions are included.','При открытии формы эта сводка передаётся Tally в ссылке и может остаться в истории браузера. Тренировки в неё не входят.','Al abrir el formulario, el enlace envía este resumen a Tally y puede quedar en el historial del navegador. No incluye sesiones.'],
    loading: ['Opening your journal…','Открываем дневник…','Abriendo tu diario…'],
    retry: ['Try again','Повторить','Reintentar'],
    loadError: ['The journal could not be opened.','Не удалось открыть дневник.','No se pudo abrir el diario.'],
    errStorage: ['Local storage failed. Check free space and storage permission, then retry in the same browser or app.','Ошибка локального хранилища. Проверьте свободное место и разрешения, затем повторите в том же браузере или приложении.','Falló el almacenamiento local. Comprueba el espacio y los permisos y vuelve a intentarlo en el mismo navegador o aplicación.'],
    errFile: ['The file could not be read. Choose an accessible local copy and try again.','Не удалось прочитать файл. Выберите доступную локальную копию и повторите.','No se pudo leer el archivo. Elige una copia local accesible y vuelve a intentarlo.'],
    errReader: ['The PLAY reader could not decode this recording. Keep the original and choose a complete supported .bin file.','Декодер PLAY не смог прочитать запись. Сохраните оригинал и выберите полный поддерживаемый файл .bin.','El lector PLAY no pudo decodificar la grabación. Conserva el original y elige un archivo .bin completo y compatible.'],
    errStoredReader: ['The original PLAY recording is retained, but its individual strokes could not be read. You can retry with the original .bin in Sync.','Исходная запись PLAY сохранена, но прочитать отдельные удары не удалось. Попробуйте выбрать исходный файл .bin в разделе синхронизации.','La grabación PLAY original se conserva, pero no se pudieron leer sus golpes. Puedes volver a importar el .bin original en Sincronizar.'],
    errFormat: ['Unsupported backup format. Choose a Tennis Trace journal backup (JSON or SQLite).','Формат копии не поддерживается. Выберите копию журнала Tennis Trace в формате JSON или SQLite.','Formato de copia no compatible. Elige una copia del diario Tennis Trace en JSON o SQLite.'],
    errInvalid: ['A session contains invalid data. Check the original backup and restore an intact copy.','В записи тренировки есть недопустимые данные. Проверьте исходную копию и восстановите неповреждённый файл.','Una sesión contiene datos no válidos. Comprueba la copia original y restaura un archivo intacto.'],
    errConflict: ['Matching session IDs refer to different devices. Keep both backups and check the source file.','Одинаковые идентификаторы тренировок относятся к разным устройствам. Сохраните обе копии и проверьте исходный файл.','Hay identificadores de sesión iguales para dispositivos distintos. Conserva ambas copias y comprueba el archivo de origen.'],
    errType: ['Choose a PLAY .bin recording.','Выберите файл записи PLAY с расширением .bin.','Elige una grabación PLAY con extensión .bin.'],
    errMissing: ['This session has been removed. Reopen the session list.','Эта тренировка была удалена. Откройте список тренировок заново.','Esta sesión se ha eliminado. Vuelve a abrir la lista.'],
    errPrefs: ['This preference applies for now. Browser settings storage is unavailable.','Параметр действует до закрытия страницы. Хранилище настроек браузера недоступно.','El ajuste se aplica por ahora. El almacenamiento de preferencias del navegador no está disponible.'],
    errExport: ['The backup could not be exported. Check storage access and try again.','Не удалось экспортировать копию. Проверьте доступ к хранилищу и повторите.','No se pudo exportar la copia. Comprueba el acceso al almacenamiento y vuelve a intentarlo.'],
    fieldAt: ['Record {n}, field {field}.','Запись {n}, поле {field}.','Registro {n}, campo {field}.'],
    detailLabel: ['Details','Подробности','Detalles']
  };

  var KINDS = ['forehand','backhand','serve','volley','smash'];
  var SPIN_STYLES = ['topspin','slice','flat'];
  var SPINS = SPIN_STYLES.concat('withSpin');
  var REPORT_SPINS = SPINS.concat('unclassified');
  var ZONES = ['center','head','handle','left','right'];
  var MARKS = {slice:'\\', flat:'|', topspin:'/', withSpin:'~', unclassified:'○'};
  var TABS = ['overview','impact','spin','serves','flow'];
  var LANGS = ['en','ru','es'];
  var own = function (o,k) { return Object.prototype.hasOwnProperty.call(o,k); };
  var isRecord = function (o) { return o !== null && typeof o === 'object' && !Array.isArray(o); };
  var finite = function (v) { return typeof v === 'number' && Number.isFinite(v); };
  var natural = function (v) { return Number.isSafeInteger(v) && v >= 0; };
  var nativeStore = !!(window.TennisJournal && typeof window.TennisJournal.exchange === 'function');
  var locales = Array.isArray(navigator.languages) && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
  function defaultLanguage() {
    if(!nativeStore&&location.search){var requested=new URLSearchParams(location.search).get('lang');if(LANGS.indexOf(requested)>=0)return requested;}
    for (var i = 0; i < locales.length; i++) {
      var s = String(locales[i]).toLowerCase().split(/[-_]/)[0];
      if (LANGS.indexOf(s) >= 0) return s;
    }
    return 'en';
  }
  function defaultUnits() {
    var tag = String(locales[0] || 'en');
    var region = '';
    try { if (typeof Intl.Locale === 'function') region = new Intl.Locale(tag).maximize().region || ''; } catch (_) {}
    if (!region) {
      var match = tag.match(/[-_]([a-z]{2})(?:[-_]|$)/i);
      region = match ? match[1].toUpperCase() : (/^en$/i.test(tag) ? 'US' : '');
    }
    return ['US','GB','LR','MM'].indexOf(region) >= 0 ? 'mph' : 'kmh';
  }
  var prefs = {language:defaultLanguage(),units:'auto',hand:'right'};
  try {
    var savedPrefs = JSON.parse(localStorage.getItem('tennis-trace.preferences.1') || '{}');
    if (isRecord(savedPrefs)) {
      if (LANGS.indexOf(savedPrefs.language) >= 0) prefs.language = savedPrefs.language;
      if (['auto','kmh','mph'].indexOf(savedPrefs.units) >= 0) prefs.units = savedPrefs.units;
      if (['right','left'].indexOf(savedPrefs.hand) >= 0) prefs.hand = savedPrefs.hand;
    }
  } catch (_) {}
  var connectionKey='tennis-trace.last-connection.1', lastConnection=[];
  try {
    var savedConnection=localStorage.getItem(connectionKey);
    if (['PLAY/usb','PLAY/bluetooth','POP/bluetooth'].includes(savedConnection)) lastConnection=savedConnection.split('/');
  } catch (_) {}
  function rememberConnection(device,method) {
    try { localStorage.setItem(connectionKey,device+'/'+method); } catch (_) {}
  }
  var state = {
    rows:[], ready:false, loadError:null, filter:'all', from:'', until:'', dateOpen:false,
    selecting:false, selection:new Set(), device:lastConnection[0]||null, method:lastConnection[1]||null, reportTab:'overview', reportKind:'all', flowPage:0,
    trend:'last5', anchor:'latest', day:'', busy:false, activity:null, reportId:null, syncReceipt:null
  };

  function t(key,args) {
    var w = words[key], text = w ? w[LANGS.indexOf(prefs.language)] : key;
    if (!args) return text;
    return text.replace(/\{(\w+)\}/g,function (whole,k) { return own(args,k) ? String(args[k]) : whole; });
  }
  function n(v, digits) {
    if (!finite(v)) return '—';
    return v.toLocaleString(prefs.language,{maximumFractionDigits:digits === undefined ? 0 : digits});
  }
  function speedUnit() { return prefs.units === 'auto' ? defaultUnits() : prefs.units; }
  function showSpeed(v) { return finite(v) ? n(speedUnit() === 'mph' ? v / 1.609344 : v,1) : '—'; }
  function duration(v) {
    if (!finite(v)) return '—';
    var secs = Math.floor(v), hours = Math.floor(secs/3600), mins = Math.floor((secs%3600)/60);
    if(hours)return n(hours)+' '+t('hr')+(mins?' '+n(mins)+' '+t('min'):'')+(secs%60?' '+n(secs%60)+' '+t('sec'):'');
    if (mins) return n(mins) + ' ' + t('min') + (secs%60 ? ' ' + n(secs%60) + ' ' + t('sec') : '');
    return n(secs) + ' ' + t('sec');
  }
  function two(v) { return String(v).padStart(2,'0'); }
  function localDay(d) { return String(d.getFullYear()).padStart(4,'0') + '-' + two(d.getMonth()+1) + '-' + two(d.getDate()); }
  function validDate(v) {
    if (typeof v !== 'string') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|[+-]\d{2}:?\d{2})?)?$/i.exec(v);
    if (!m) return null;
    var y=+m[1], mo=+m[2], day=+m[3], h=+(m[4]||0), min=+(m[5]||0), s=+(m[6]||0);
    if (!y || mo < 1 || mo > 12 || day < 1 || day > new Date(Date.UTC(y,mo,0)).getUTCDate() || h>23 || min>59 || s>59) return null;
    var d=m[8]?new Date(v.replace(' ','T')):new Date(0);
    if(!m[8]){d.setFullYear(y,mo-1,day);d.setHours(h,min,s,+(String(m[7]||'').slice(0,3).padEnd(3,'0')));}
    if (!Number.isFinite(d.getTime())) return null;
    if (!m[8] && (d.getHours() !== h || d.getDate() !== day)) return null;
    return d;
  }
  function dateText(d, detailed) {
    if (!d) return t('unknownDate');
    return d.toLocaleDateString(prefs.language,{year:'numeric',month:detailed ? 'long' : 'short',day:'numeric'});
  }
  function dateClock(r) {
    var d=validDate(r.started);
    if (d && typeof r.started === 'string' && /[T ]\d{2}:/.test(r.started)) return d.toLocaleTimeString(prefs.language,{hour:'2-digit',minute:'2-digit'});
    if (typeof r.localStamp === 'string') {
      var match = /(?:^|[T ])((?:[01]\d|2[0-3]):[0-5]\d)(?::[0-5]\d)?(?:$|[ .Z])/.exec(r.localStamp);
      if (match) return t('timeOnly',{time:match[1]});
    }
    return '';
  }
  function datetimeInput(d) { return d ? localDay(d)+'T'+two(d.getHours())+':'+two(d.getMinutes())+':'+two(d.getSeconds()) : ''; }
  function strokes(r) { return r.device==='POP' ? popStrokes(r) : (Array.isArray(r.strokes) ? r.strokes : []); }
  function copyRecord() {
    var target = Object.create(null);
    for (var i=0;i<arguments.length;i++) {
      var src=arguments[i];
      if (isRecord(src)) Object.keys(src).forEach(function(k) { target[k]=src[k]; });
    }
    return target;
  }
  function fail(code,detail,field,index) { var e=new Error(code); e.code=code; e.detail=detail; e.field=field; e.index=index; return e; }
  function describe(e,defaultCode) {
    var key=e && own(words,e.code) ? e.code : (defaultCode || 'errStorage');
    var msg=t(key);
    if (e && e.field) msg += ' '+t('fieldAt',{n:n((e.index||0)+1),field:e.field});
    if (e && e.detail) msg += ' '+t('detailLabel')+' · '+String(e.detail).slice(0,220);
    return msg;
  }
  function repairSession(row) {
    var fixed=typeof globalThis.repairTennisJournalSession === 'function' ? globalThis.repairTennisJournalSession(row) : row;
    return repairArchivedPopDate(fixed);
  }
  var localRepair;
  function repairLocalJournal() {
    if (nativeStore) return Promise.resolve();
    if (!localRepair) localRepair=localTransaction(function(rows) {
      var updates=[];
      rows.forEach(function(row){var fixed=repairSession(row);if(fixed!==row)updates.push(fixed);});
      return {put:updates};
    }).catch(function(e){localRepair=null;throw e;});
    return localRepair;
  }
  function validateSession(row,index) {
    function bad(k) { throw fail('errInvalid',null,k,index); }
    if (!isRecord(row)) bad('session');
    if (typeof row.id !== 'string' || !row.id.trim()) bad('id');
    try { encodeURIComponent(row.id); } catch (_) { bad('id'); }
    if (row.device !== 'PLAY' && row.device !== 'POP') bad('device');
    if (row.started != null && typeof row.started !== 'string') bad('started');
    if (row.seconds != null && (!finite(row.seconds) || row.seconds < 0 || row.seconds > Number.MAX_SAFE_INTEGER)) bad('seconds');
    if (row.shots != null && !natural(row.shots)) bad('shots');
    if (row.archivedPiq != null && !finite(row.archivedPiq)) bad('archivedPiq');
    if (row.favorite != null && typeof row.favorite !== 'boolean') bad('favorite');
    if (row.mode != null && row.mode !== 'training' && row.mode !== 'match') bad('mode');
    if (row.notes != null && typeof row.notes !== 'string') bad('notes');
    if (row.raw != null && typeof row.raw !== 'string') bad('raw');
    if (row.strokes != null && !Array.isArray(row.strokes)) bad('strokes');
    strokes(row).forEach(function(s,i) {
      if (!isRecord(s)) bad('strokes['+i+']');
      [['kind',KINDS],['zone',ZONES],['spin',SPINS]].forEach(function(pair) {
        if (s[pair[0]] != null && pair[1].indexOf(s[pair[0]])<0) bad('strokes['+i+'].'+pair[0]);
      });
      ['powerPct','spinPct'].forEach(function(k) { if (s[k]!=null && (!finite(s[k]) || s[k]<0 || s[k]>100)) bad('strokes['+i+'].'+k); });
      if (s.speedKmh!=null && (!finite(s.speedKmh) || s.speedKmh<0)) bad('strokes['+i+'].speedKmh');
      if (s.at!=null && (!finite(s.at) || s.at<0)) bad('strokes['+i+'].at');
    });
    if (row.sets!=null && !Array.isArray(row.sets)) bad('sets');
    (row.sets||[]).forEach(function(set,i) {
      if (!isRecord(set) || !natural(set.us) || !natural(set.them)) bad('sets['+i+']');
      ['partner','opponent','opponent2'].forEach(function(k) { if (set[k]!=null && typeof set[k]!=='string') bad('sets['+i+'].'+k); });
    });
    return row;
  }
  function mergeOpaque(current,incoming){
    var output=copyRecord(incoming,current),work=[[current,incoming,output]];
    while(work.length){
      var item=work.pop(),old=item[0],fresh=item[1],out=item[2];
      if(!isRecord(old)||!isRecord(fresh))continue;
      Object.keys(fresh).forEach(function(k){if(own(old,k)&&isRecord(old[k])&&isRecord(fresh[k])){
        out[k]=copyRecord(fresh[k],old[k]);work.push([old[k],fresh[k],out[k]]);
      }});
    }return output;
  }
  function transferDetails(value,reserved){
    var extras=Object.create(null);Object.keys(value).forEach(function(k){if(reserved.indexOf(k)<0)extras[k]=value[k];});return extras;
  }
  function mergePlayExclusionProofs(previous,incoming,marks) {
    var proofs=new Map();
    [previous,incoming].forEach(function(rows){
      if(rows===undefined)return;
      if(!Array.isArray(rows)||rows.length>200000)throw fail('errInvalid',null,'playExclusionProofs');
      rows.forEach(function(row,i){
        var m=Array.isArray(row)&&row.length===3&&typeof row[0]==='string'&&
          /^play:550200[0-9a-f]{94}\/(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}):(0|[1-9]\d{0,2}):(0|[1-9]\d{0,4}):(0|[1-9]\d{0,4}):(0|[1-9a-f][0-9a-f]{0,15})$/.exec(row[0]);
        if(!m||m[1]<'2000'||m[1]>='2256'||!validDate(m[1]+'Z')||+m[2]>255||+m[3]>65535||+m[4]>65535||
          (m[4]==='0'&&m[5]!=='cbf29ce484222325')||typeof row[1]!=='string'||!/^play-[0-9a-f]{64}$/.test(row[1])||
          (row[2]!==0&&row[2]!==1))throw fail('errInvalid',null,'playExclusionProofs',i);
        if(marks&&!marks.has(row[0]))return;
        var first=proofs.get(row[0]);
        if(first){if(first[1]!==row[1]||row[2]===1)first[2]=1;}
        else proofs.set(row[0],row.slice());
      });
    });
    if(proofs.size>200000)throw fail('errInvalid',null,'playExclusionProofs');
    return Array.from(proofs.values());
  }
  function unpackBackup(value) {
    if(!isRecord(value)||value.format!=='tennis-trace-journal'||value.version!==1||!Array.isArray(value.sessions))throw fail('errFormat');
    var rows=value.sessions.map(function(row,i){return validateSession(repairSession(row),i);});
    if(value.deletedIds!=null&&(!Array.isArray(value.deletedIds)||value.deletedIds.some(function(id){return typeof id!=='string'||!id;})))throw fail('errFormat');
    return {rows:rows,deletedIds:value.deletedIds||[],extras:transferDetails(value,['format','version','sessions','deletedIds'])};
  }
  function mergedRow(current,incoming) {
    if (current.device!==incoming.device) throw fail('errConflict');
    var row=copyRecord(incoming,current);
    Object.keys(incoming).forEach(function(k) {
      if (current[k]==null && incoming[k]!=null) row[k]=incoming[k];
    });
    if (!strokes(current).length && strokes(incoming).length) row.strokes=incoming.strokes;
    if (!current.raw && incoming.raw) row.raw=incoming.raw;
    if (Array.isArray(current.journalEditedFields)) current.journalEditedFields.forEach(function(k) {
      if (['started','mode','notes','sets','favorite','matchFormat','surface','venue','feeling'].indexOf(k)>=0) {
        if (own(current,k)) row[k]=current[k]; else delete row[k];
      }
    });
    // A matched visible journal entry keeps its original status when another copy is restored.
    if(row.sensorIdle===true&&current.sensorIdle!==true)delete row.sensorIdle;
    row.id=current.id;
    return row;
  }
  function wireIdentity(r){
    var w=r&&r.popWire;
    if(!isRecord(w)||w.complete!==true||!natural(w.receivedMotions)||w.receivedMotions===0||w.recordId==null||typeof r.sensorKey!=='string'||!r.sensorKey)return null;
    var evidence=w.motionEvidence;if(!(typeof evidence==='string'&&evidence.length)&&!(Array.isArray(evidence)&&evidence.length))return null;
    return JSON.stringify([r.sensorKey,w.recordId,evidence]);
  }
  function keepEvidence(row,previous){
    if(!previous||typeof previous.raw!=='string'||!previous.raw||previous.raw===row.raw&&previous.sensorKey===row.sensorKey)return;
    var list=Array.isArray(row.popOtherArchives)?row.popOtherArchives.slice():[];
    if(!list.some(function(e){return isRecord(e)&&e.raw===previous.raw&&e.sensorKey===previous.sensorKey;})){
      var snapshot={raw:previous.raw,pop:previous.pop,popWire:previous.popWire};if(typeof previous.sensorKey==='string')snapshot.sensorKey=previous.sensorKey;
      list.push(snapshot);row.popOtherArchives=list;
    }
  }
  function mergeWire(current,incoming,recoverDate) {
    var merged=mergedRow(current,incoming),first=current.popWire,second=incoming.popWire;
    var improves=isRecord(first)&&isRecord(second)&&first.complete!==true&&second.complete===true&&current.sensorKey===incoming.sensorKey&&first.recordId===second.recordId;
    if(improves||recoverDate){
      ['raw','pop','popWire','sensorKey','strokes','shots','seconds','archivedPiq'].forEach(function(k){if(own(incoming,k))merged[k]=incoming[k];});
      var keptStart=(Array.isArray(current.journalEditedFields)&&current.journalEditedFields.indexOf('started')>=0)||(isRecord(current.pop)&&current.pop.start_time==null&&validDate(current.started));
      if(!keptStart&&incoming.started!=null)merged.started=incoming.started;
      if(recoverDate)merged.id=incoming.id;keepEvidence(merged,current);
    }else if(isRecord(first)&&isRecord(second))keepEvidence(merged,incoming);
    if(Array.isArray(current.legacyRecords)||Array.isArray(incoming.legacyRecords)){
      var records=(Array.isArray(current.legacyRecords)?current.legacyRecords:[]).slice(),seen=new Set(records.map(function(e){return isRecord(e)?e.fingerprint:null;}));
      (Array.isArray(incoming.legacyRecords)?incoming.legacyRecords:[]).forEach(function(e){if(!isRecord(e)||!e.fingerprint||!seen.has(e.fingerprint)){records.push(e);if(isRecord(e))seen.add(e.fingerprint);}});
      merged.legacyRecords=records;
    }
    return merged;
  }
  function samePopArchive(a,b){
    if(!isRecord(a)||!isRecord(b))return false;
    if(a.local_id!=null&&a.start_time!=null&&b.local_id!=null&&b.start_time!=null){
      return ['local_id','start_time','duration_time','total_shot_count'].every(function(key){
        var x=a[key],y=b[key];if(x==null||y==null)return x==null&&y==null;
        return (typeof x==='number'?plainDecimal(x):String(x))===(typeof y==='number'?plainDecimal(y):String(y));
      });
    }
    return Object.keys(a).length>0&&JSON.stringify(a)===JSON.stringify(b);
  }
  function mergePlan(rows,incoming,explicitRestore) {
    var explicitCopies=new Set();
    if(explicitRestore){
      var declared=new Map();
      incoming.forEach(function(r){
        if(r.device!=='PLAY'||typeof r.raw!=='string'||!r.raw)return;
        var first=declared.get(r.raw);
        if(first!==undefined && first!==r.id){explicitCopies.add(first);explicitCopies.add(r.id);}
        else declared.set(r.raw,r.id);
      });
    }
    var byId=new Map(),bySource=new Map(),byPopSource=new Map(),byEvidence=new Map(),writes=new Map(),removed=new Set(),newIds=[],existingIds=[],updatedIds=[],result={added:0,merged:0};
    function remember(target,key,id,evidence){
      if(!key||evidence==null)return;if(!target.has(key))target.set(key,new Map());target.get(key).set(id,evidence);
    }
    function matching(target,key,value,equal){
      var group=target.get(key),hits=[];if(!group)return null;
      group.forEach(function(evidence,id){if(byId.has(id)&&equal(value,evidence))hits.push(byId.get(id));});
      return hits.length===1?hits[0]:null;
    }
    function exact(a,b){return a===b;}
    function index(r){
      byId.set(r.id,r);
      if(r.device==='PLAY'&&typeof r.playSourceId==='string'&&typeof r.raw==='string')remember(bySource,r.playSourceId,r.id,r.raw);
      if(r.device==='POP'&&typeof r.popSourceId==='string'&&isRecord(r.pop))remember(byPopSource,r.popSourceId,r.id,r.pop);
      if(Array.isArray(r.legacyRecords))r.legacyRecords.forEach(function(item){
        if(!isRecord(item)||!isRecord(item.session))return;
        if(r.device==='PLAY'&&isRecord(item.session.play_log)){
          var blob=item.session.play_log,raw=typeof blob.data==='string'?blob.data:blob.sessionField==='raw'?r.raw:null;
          if(typeof raw==='string'&&/^[0-9a-f]{64}$/.test(blob.sha256||''))remember(bySource,'play-'+blob.sha256,r.id,raw);
        }else if(r.device==='POP'&&typeof item.journalSourceId==='string'){
          var pop=parsedValue(item.session.pop_json);if(isRecord(pop))remember(byPopSource,item.journalSourceId,r.id,pop);
        }
      });
      var key=wireIdentity(r);if(key){if(!byEvidence.has(key))byEvidence.set(key,new Set());byEvidence.get(key).add(r.id);}
    }
    rows.forEach(index);
    incoming.forEach(function(r){
      var current=byId.get(r.id),recoverDate=false,alias;
      if(!current&&!explicitCopies.has(r.id)&&r.device==='PLAY'&&r.raw){
        current=matching(bySource,r.id,r.raw,exact);
        if(!current&&typeof r.playSourceId==='string'){
          alias=byId.get(r.playSourceId);current=alias&&alias.raw===r.raw?alias:matching(bySource,r.playSourceId,r.raw,exact);
        }
      }
      if(!current&&r.device==='POP'&&isRecord(r.pop)){
        current=matching(byPopSource,r.id,r.pop,samePopArchive);
        if(!current&&typeof r.popSourceId==='string'){
          alias=byId.get(r.popSourceId);current=alias&&samePopArchive(alias.pop,r.pop)?alias:matching(byPopSource,r.popSourceId,r.pop,samePopArchive);
        }
      }
      var key=wireIdentity(r);
      if(!current&&key&&byEvidence.has(key)&&isRecord(r.pop)){
        var candidates=Array.from(byEvidence.get(key)).map(function(id){return byId.get(id);}).filter(function(o){return o&&isRecord(o.pop)&&wireIdentity(o)===key&&((o.pop.start_time==null)!==(r.pop.start_time==null));});
        if(candidates.length===1){current=candidates[0];recoverDate=r.pop.start_time!=null;}
      }
      var next=current?mergeWire(current,r,recoverDate):r;
      if(recoverDate&&current.id!==next.id){removed.add(current.id);writes.delete(current.id);byId.delete(current.id);}
      if(current){
        existingIds.push(next.id);result.merged++;
        if(recoverDate||next.raw!==current.raw||next.shots!==current.shots||next.started!==current.started)updatedIds.push(next.id);
      }else{newIds.push(next.id);result.added++;}
      writes.set(next.id,next);index(next);
    });
    result.newIds=newIds;result.existingIds=existingIds;result.updatedIds=updatedIds;
    return {put:Array.from(writes.values()),remove:Array.from(removed),result:result};
  }
  function bridge(op,args) {
    var answer;
    try { answer=JSON.parse(window.TennisJournal.exchange(JSON.stringify(copyRecord(args,{op:op})))); }
    catch (e) { throw fail('errStorage',e.message); }
    if (!isRecord(answer) || answer.ok!==true) throw fail(op==='export'||op==='exportSqlite' ? 'errExport':'errStorage',isRecord(answer) && answer.error);
    return answer.value;
  }
  var dbPromise;
  function openDB() {
    if (!dbPromise) {
      dbPromise=new Promise(function(resolve,reject) {
        var request;
        try { request=window.indexedDB.open('tennis-trace-journal',2); }
        catch (e) { reject(e); return; }
        request.onupgradeneeded=function() {
          var db=request.result;
          if (!db.objectStoreNames.contains('sessions')) db.createObjectStore('sessions',{keyPath:'id'});
          ['deleted','handles'].forEach(function(k){if(!db.objectStoreNames.contains(k))db.createObjectStore(k);});
        };
        request.onerror=function() { reject(request.error); };
        request.onblocked=function() { reject(fail('errStorage')); };
        request.onsuccess=function() {
          var db=request.result;
          db.onversionchange=function() { db.close(); dbPromise=null; };
          resolve(db);
        };
      }).catch(function(e) { dbPromise=null; throw e; });
    }
    return dbPromise;
  }
  async function localTransaction(planner,readMeta,onceKey) {
    var db=await openDB();
    return new Promise(function(resolve,reject) {
      var tx=db.transaction(planner?(readMeta||onceKey?['sessions','deleted','handles']:['sessions','deleted']):['sessions'],planner?'readwrite':'readonly'), store=tx.objectStore('sessions');
      var request=store.getAll(), result, problem, rows=null, deleted=planner?null:[],oldExtras=null,metaReady=!readMeta,onceReady=!onceKey,alreadyDone=false;
      function perform() {
        if(!rows || !deleted || !metaReady || !onceReady)return;
        if(alreadyDone){result=null;return;}
        try {
          if(!planner){result=rows;return;}
          var plan=planner(rows,new Set(deleted),oldExtras);result=plan.result;
          (plan.put||[]).forEach(function(r){store.put(r);});
          (plan.remove||[]).forEach(function(id){store.delete(id);});
          (plan.mark||[]).forEach(function(id){tx.objectStore('deleted').put(1,id);});
          (plan.unmark||[]).forEach(function(id){tx.objectStore('deleted').delete(id);});
          if(plan.extras)tx.objectStore('handles').put(plan.extras,'transfer-extras');
          if(onceKey)tx.objectStore('handles').put(true,onceKey);
        } catch(e){problem=e;tx.abort();}
      }
      request.onsuccess=function(){rows=request.result;perform();};
      if(planner){var marks=tx.objectStore('deleted').getAllKeys();marks.onsuccess=function(){deleted=marks.result;perform();};}
      if(onceKey){var marker=tx.objectStore('handles').get(onceKey);marker.onsuccess=function(){alreadyDone=marker.result===true;onceReady=true;perform();};}
      if(readMeta){var meta=tx.objectStore('handles').get('transfer-extras');meta.onsuccess=function(){oldExtras=meta.result;metaReady=true;perform();};}
      tx.oncomplete=function() { resolve(result); };
      tx.onabort=function() { reject(problem || tx.error || fail('errStorage')); };
      tx.onerror=function() {};
    });
  }
  async function storedRows() {
    var rows=nativeStore ? bridge('list') : await localTransaction(null);
    if (!Array.isArray(rows)) throw fail('errStorage');
    return rows.map(repairSession);
  }
  async function updateRows(planner) {
    if (!nativeStore) return localTransaction(planner);
    var rows=bridge('list');
    if (!Array.isArray(rows)) throw fail('errStorage');
    var plan=planner(rows);
    if (plan.put && plan.put.length) bridge('put',{rows:plan.put});
    if (plan.remove && plan.remove.length) bridge('remove',{ids:plan.remove});
    return plan.result;
  }
  async function importRows(incoming,explicitRestore,receipted,restoredTombstones,transferExtras) {
    incoming=incoming.map(repairSession);
    if(nativeStore){
      var prepared;
      if(receipted)prepared={put:incoming};
      else {var stored=bridge('list');if(!Array.isArray(stored))throw fail('errStorage');prepared=mergePlan(stored,incoming,explicitRestore);}
      var request={rows:prepared.put};
      if(receipted)request.sensorTransfer=true;
      if(explicitRestore){if(isRecord(transferExtras))request.extras=transferExtras;if(Array.isArray(restoredTombstones))request.deletedIds=restoredTombstones;}
      var result=bridge(explicitRestore?'restore':'ingest',request);
      if(!isRecord(result)||!natural(result.added)||!natural(result.merged))throw fail('errStorage');
      return copyRecord(result,{added:result.added,merged:result.merged+incoming.length-prepared.put.length,skipped:natural(result.skipped)?result.skipped:0,read:incoming.length});
    }
    var verifiedStored=await checkedStoredAliases(incoming);
    var hasExtras=explicitRestore&&isRecord(transferExtras)&&Object.keys(transferExtras).length>0;
    return localTransaction(function(stored,deleted,oldExtras){
      var policy=admission(stored,incoming,deleted,explicitRestore,verifiedStored),eligible=policy.eligible;
      var plan=mergePlan(stored,eligible,explicitRestore);plan.result.skipped=incoming.length-eligible.length;plan.result.read=incoming.length;plan.result.durable=true;
      plan.result.savedIds=plan.put.map(function(r){return r.id;});
      if(receipted)plan.result.idleIds=plan.put.filter(function(r){return !inWorkoutHistory(r);}).map(function(r){return r.id;});
      plan.result.deletedIds=policy.skipped;
      plan.result.verifiedRawIds=[];plan.result.verifiedDeletedIds=[];
      if(explicitRestore&&Array.isArray(restoredTombstones)){
        var activeIds=new Set(stored.map(function(r){return r.id;}).concat(plan.put.map(function(r){return r.id;})));
        plan.mark=restoredTombstones.filter(function(id){return typeof id==='string'&&!activeIds.has(id);});
      }
      if(explicitRestore){plan.unmark=policy.clearWeak.slice();eligible.forEach(function(r){plan.unmark.push(r.id);if(typeof r.playSourceId==='string')plan.unmark.push(r.playSourceId);});}
      if(hasExtras||(explicitRestore&&oldExtras&&own(oldExtras,'playExclusionProofs'))){
        plan.extras=mergeOpaque(oldExtras,transferExtras);
        var retained=new Set(deleted);(plan.mark||[]).forEach(function(id){retained.add(id);});(plan.unmark||[]).forEach(function(id){retained.delete(id);});
        var proofs=mergePlayExclusionProofs(isRecord(oldExtras)?oldExtras.playExclusionProofs:undefined,
          isRecord(transferExtras)?transferExtras.playExclusionProofs:undefined,retained);
        if(proofs.length)plan.extras.playExclusionProofs=proofs;else delete plan.extras.playExclusionProofs;
      }
      return plan;
    },explicitRestore);
  }
  function editRow(id,worker) {
    return updateRows(function(rows) {
      var current=rows.find(function(r) { return r.id===id; });
      if (!current) throw fail('errMissing');
      var next=worker(current);
      return {put:next ? [validateSession(next,0)] : [], result:next};
    });
  }
  function removeRows(ids) { return updateRows(function(rows) {
    var records=rows.filter(function(r){return ids.has(r.id);}),found=records.map(function(r){return r.id;}),mark=found.slice();
    records.forEach(function(r){if(typeof r.playSourceId==='string')mark.push(r.playSourceId);});
    return {remove:found,mark:mark,result:found.length};
  }); }
  function asBase64(bytes) {
    var pieces=[];
    for (var i=0;i<bytes.length;i+=24576) pieces.push(btoa(String.fromCharCode.apply(null,bytes.subarray(i,i+24576))));
    return pieces.join('');
  }
  function fromBase64(text) {
    var binary=atob(text), bytes=new Uint8Array(binary.length);
    for (var i=0;i<bytes.length;i++) bytes[i]=binary.charCodeAt(i);
    return bytes;
  }
  function readFile(file,asText,signal) {
    return new Promise(function(resolve,reject) {
      var reader=new FileReader();
      function cancel(){reader.abort();}
      function unlisten(){if(signal)signal.removeEventListener('abort',cancel);}
      if(signal){if(signal.aborted){reject(fail('errFile'));return;}signal.addEventListener('abort',cancel,{once:true});}
      reader.onload=function(){unlisten();resolve(reader.result);};
      reader.onerror=reader.onabort=function(){unlisten();reject(fail('errFile',reader.error&&reader.error.name));};
      if (asText) reader.readAsText(file); else reader.readAsArrayBuffer(file);
    });
  }
  async function decode(bytes) {
    try {
      if (typeof globalThis.readTennisPlay!=='function') throw fail('errReader');
      var row=await globalThis.readTennisPlay(bytes);
      validateSession(row,0);
      if (row.device!=='PLAY') throw fail('errReader');
      return row;
    } catch (e) { throw fail('errReader',e.code==='errReader' ? e.detail : e.message); }
  }
  async function decodeFileGroup(bytes) {
    if(typeof globalThis.readTennisPlaySessions!=='function'){var single=copyRecord(await decode(bytes));single.raw=asBase64(bytes);return [knowDecodedAlias(single)];}
    try{
      var rows=await globalThis.readTennisPlaySessions(bytes);
      if(!Array.isArray(rows)||!rows.length)throw fail('errReader');
      return rows.map(function(row,i){validateSession(row,i);if(row.device!=='PLAY')throw fail('errReader');
        var copy=copyRecord(row);if(!copy.raw&&rows.length===1)copy.raw=asBase64(bytes);if(!copy.raw)throw fail('errReader');return knowDecodedAlias(copy);});
    }catch(e){throw fail('errReader',e.code==='errReader'?e.detail:e.message);}
  }
  var confirmedPlayAliases=new WeakMap(),migrationPromise=null;
  function playAlias(value){
    return typeof value==='string'&&/^play:[0-9a-f]{100}\/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}:\d{1,3}:\d+:\d+:[0-9a-f]{1,16}$/.test(value);
  }
  function popAlias(value){return typeof value==='string'&&/^pop\/[^/\x00-\x1f]+(?:\/[^/\x00-\x1f]+)+$/.test(value);}
  function knownPopAlias(r) {
    if(r.device!=='POP')return null;
    var values=new Set();
    function check(v){if(popAlias(v))values.add(v);}
    check(r.slot);if(isRecord(r.pop))check(r.pop.slot);if(isRecord(r.legacyBrowser))check(r.legacyBrowser.slot);
    if(Array.isArray(r.legacyRecords))r.legacyRecords.forEach(function(rec){if(isRecord(rec)&&isRecord(rec.session))check(rec.session.slot);});
    if(values.size!==1)return null;var slot=values.values().next().value;
    return r.legacyIdentity!=null&&r.legacyIdentity!==slot?null:slot;
  }
  function cachedAlias(r){return r.device==='POP'?knownPopAlias(r):confirmedPlayAliases.get(r)||null;}
  async function bindAliases(rows){
    for(var i=0;i<rows.length;i++){
      var r=rows[i];if(r.device!=='PLAY'||!r.raw||confirmedPlayAliases.has(r))continue;
      var key=null;
      try{
        if(typeof globalThis.readTennisPlay==='function'){
          var exact=await globalThis.readTennisPlay(fromBase64(r.raw));
          if(exact&&(exact.id===r.id||exact.id===r.playSourceId)&&exact.checksumVerified!==false&&playAlias(exact.legacyIdentity))key=exact.legacyIdentity;
        }
      }catch(_){}
      confirmedPlayAliases.set(r,key);
    }
  }
  function knowDecodedAlias(row){
    if(row.device==='PLAY'&&row.checksumVerified!==false&&playAlias(row.legacyIdentity))confirmedPlayAliases.set(row,row.legacyIdentity);return row;
  }
  async function checkedStoredAliases(incoming){
    await bindAliases(incoming);
    var wanted=new Set(incoming.map(cachedAlias).filter(playAlias)),confirmed=new Map();if(!wanted.size)return confirmed;
    var relevant=state.rows.filter(function(r){return r.device==='PLAY'&&wanted.has(r.legacyIdentity);});
    await bindAliases(relevant);relevant.forEach(function(r){var alias=cachedAlias(r);if(alias)confirmed.set(r.id,{alias:alias,raw:r.raw});});return confirmed;
  }
  function admission(stored,incoming,deleted,restore,verifiedStored) {
    var countsByAlias=new Map(),ids=new Set(stored.map(function(r){return r.id;}));
    function count(r,alias){if(!alias)return;if(!countsByAlias.has(alias))countsByAlias.set(alias,new Set());countsByAlias.get(alias).add(r.device==='PLAY'&&typeof r.playSourceId==='string'?r.playSourceId:r.id);}
    stored.forEach(function(r){var verified=verifiedStored&&verifiedStored.get(r.id);
      count(r,r.device==='POP'?knownPopAlias(r):verified&&verified.raw===r.raw?verified.alias:null);
    });
    incoming.forEach(function(r){count(r,cachedAlias(r));});
    var eligible=[],skipped=[],clearWeak=[];
    incoming.forEach(function(r){
      var alias=cachedAlias(r),unique=alias&&countsByAlias.get(alias)&&countsByAlias.get(alias).size===1;
      if(restore){eligible.push(r);if(unique)clearWeak.push(alias);return;}
      var suppressed=deleted.has(r.id)||(typeof r.playSourceId==='string'&&deleted.has(r.playSourceId))||(unique&&deleted.has(alias));
      if(suppressed&&!ids.has(r.id))skipped.push(r.id);else eligible.push(r);
    });return {eligible:eligible,skipped:skipped,clearWeak:clearWeak};
  }
  async function oldBrowserDatabase(){
    var api=window.indexedDB;
    if(typeof api.databases==='function'){
      try{var listed=await api.databases();if(!listed.some(function(d){return d.name==='racket-journal';}))return null;}catch(_){}
    }
    return new Promise(function(resolve,reject){
      var req=api.open('racket-journal'),absent=false;
      req.onupgradeneeded=function(e){if(e.oldVersion===0){absent=true;req.transaction.abort();}};
      req.onerror=function(){if(absent)resolve(null);else reject(req.error||fail('errPrevious'));};
      req.onblocked=function(){reject(fail('errPrevious'));};req.onsuccess=function(){resolve(req.result);};
    });
  }
  async function readOldBrowser(){
    var db=await oldBrowserDatabase();if(!db)return {records:[],marks:[]};
    try{
      if(!db.objectStoreNames.contains('sessions'))throw fail('errPrevious');
      return await new Promise(function(resolve,reject){
        var settings=db.objectStoreNames.contains('settings'),tx=db.transaction(settings?['sessions','settings']:['sessions'],'readonly');
        var rows=tx.objectStore('sessions').getAll(),keys=null,values=null;
        if(settings){
          var range=typeof IDBKeyRange==='function'?IDBKeyRange.bound('deleted/','deleted/\uffff'):undefined,store=tx.objectStore('settings');
          keys=store.getAllKeys(range);values=store.getAll(range);
        }
        tx.oncomplete=function(){var marks=[];
          if(keys)keys.result.forEach(function(k,i){var v=values.result[i];
            if(typeof k==='string'&&k.indexOf('deleted/')===0&&(v===true||(isRecord(v)&&v.value===true))&&k.length>8)marks.push(k.slice(8));
          });resolve({records:rows.result,marks:marks});};
        tx.onabort=function(){reject(tx.error||fail('errPrevious'));};tx.onerror=function(){};
      });
    }finally{db.close();}
  }
  async function previousRows(records){
    var oldRows=[];
    for(var i=0;i<records.length;i++){
      var old=records[i];if(!isRecord(old))throw fail('errPrevious');var raw=old.raw==null?old.play_log:old.raw;
      if(typeof Blob==='function'&&raw instanceof Blob)raw=new Uint8Array(await readFile(raw,false));
      else if(Object.prototype.toString.call(raw)==='[object ArrayBuffer]')raw=new Uint8Array(raw);
      var model=String(old.source||old.device||(raw?'PLAY':isRecord(old.pop)?'POP':'')).toLowerCase();
      var ann=old.annotation==null?old.annotation_json:old.annotation;
      oldRows.push({id:old.id,source:model,slot:old.slot==null?null:old.slot,started_at:old.startedAt||old.started_at||old.started||null,
        duration_s:finite(old.duration_s)?old.duration_s:numeric(old.seconds),stroke_count:natural(old.stroke_count)?old.stroke_count:(natural(old.shots)?old.shots:null),
        play_log:raw==null?null:raw,pop_json:old.pop==null?(old.pop_json||null):JSON.stringify(old.pop),
        annotation_json:typeof ann==='string'?ann:isRecord(ann)?JSON.stringify(ann):null});
    }
    var normalized=(await convertSqlite({kind:'legacy',tables:{sessions:oldRows}})).rows;
    normalized.forEach(function(r,i){
      var original=records[i],snapshot=Object.create(null);
      Object.keys(original).forEach(function(k){
        if(k==='raw'||k==='play_log'){if(original[k]!=null)snapshot[k]={encoding:'base64',sessionField:'raw'};}
        else snapshot[k]=archivedCell(original[k]);
      });r.legacyBrowser=snapshot;
      if(typeof original.favorite==='boolean')r.favorite=original.favorite;
      if(typeof original.notes==='string')r.notes=original.notes;
      if(original.mode==='match'||original.mode==='training')r.mode=original.mode;
      if(r.device==='POP'&&popAlias(original.slot))r.legacyIdentity=original.slot;
    });return normalized;
  }
  async function adoptPreviousBrowser() {
    var key='adopted-racket-journal-v1';
    if(await handleStore('readonly',function(s){return s.get(key);}))return;
    var source=await readOldBrowser(),incoming=await previousRows(source.records),verifiedStored=await checkedStoredAliases(incoming);
    await localTransaction(function(stored,deleted){
      var all=new Set(deleted);source.marks.forEach(function(id){all.add(id);});
      var policy=admission(stored,incoming,all,false,verifiedStored),plan=mergePlan(stored,policy.eligible);
      var active=new Set(stored.map(function(r){return r.id;}).concat(plan.put.map(function(r){return r.id;})));
      plan.mark=source.marks.filter(function(id){return !active.has(id);});return plan;
    },false,key);
  }
  function ensurePreviousBrowser(){
    if(nativeStore)return Promise.resolve();
    if(!migrationPromise)migrationPromise=adoptPreviousBrowser().catch(function(e){migrationPromise=null;notify(describe(e,'errPrevious'),true);});
    return migrationPromise;
  }
  var refreshSerial=0;
  async function refresh(drawNow) {
    var token=++refreshSerial;
    try {
      await ensurePreviousBrowser();await repairLocalJournal();var rows=await storedRows();
      rows.forEach(validateSession);
      if (token!==refreshSerial) return;
      state.challenges=rows.filter(function(r){return r.journalEntryType==='challenge';});
      state.rows=rows.filter(function(r){return r.journalEntryType!=='challenge';}); state.ready=true; state.loadError=null;
    } catch (e) {
      if (token!==refreshSerial) return;
      state.loadError=e; state.ready=false;
    }
    if(drawNow!==false && !(transportHost && document.contains(transportHost) && route().page==='sync' && state.method==='bluetooth'))draw();
  }
  var VIS=window.TennisTraceVisuals||{symbols:{},nav:{},devices:{}};
  var NS='http://www.w3.org/2000/svg';
  function h(tag,cls,content) {
    var el=document.createElement(tag); if (cls) el.className=cls;
    if (content!==undefined && content!==null) el.textContent=String(content);
    return el;
  }
  function svg(tag,attrs) { var el=document.createElementNS(NS,tag); Object.keys(attrs||{}).forEach(function(k) { el.setAttribute(k,attrs[k]); }); return el; }
  function add(parent) { for (var i=1;i<arguments.length;i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function clear(el) { while(el.firstChild) el.removeChild(el.firstChild); return el; }
  var icons={
    sessions:'M4 6h16M4 12h16M4 18h10', sync:'M5 8a7 7 0 0 1 12-3l3 3m0-5v5h-5M19 16a7 7 0 0 1-12 3l-3-3m0 5v-5h5',
    trends:'M3 19h18M4 15l5-6 4 3 6-7m-5 0h5v5', data:'M4 7h16v13H4zM3 4h18v3H3zM9 10h6',
    star:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z',
    calendar:'M4 6h16v14H4zM8 3v6m8-6v6M4 11h16', file:'M6 3h8l4 4v14H6zM14 3v5h4M9 13h6m-6 4h5',
    back:'m14 5-7 7 7 7', edit:'m4 20 4-1 12-12-3-3L5 16zM14 7l3 3', delete:'M4 7h16m-14 0 1 14h10l1-14m-9 0V4h6v3m-5 3v7m4-7v7',
    close:'m6 6 12 12M18 6 6 18', plus:'M12 5v14M5 12h14', upload:'M4 16v4h16v-4M12 16V4m-5 5 5-5 5 5',
    down:'M4 16v4h16v-4M12 4v11m-5-5 5 5 5-5', clock:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18m0 4v5l3 2',
    folder:'M3 6h7l2 2h9v12H3z', list:'M4 5h16v14H4zM7 9h2m2 0h6m-10 5h2m2 0h6',
    info:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18m0 8v5m0-9v.3'
  };
  function icon(name) {
    var root=svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'});
    if(VIS.nav[name]){VIS.nav[name].forEach(function(path){add(root,svg('path',path));});return root;}
    return add(root,svg('path',{d:icons[name]||icons.info}));
  }
  function button(label,fn,cls,ico) {
    var el=h('button',cls||'btn'); el.type='button';
    if (ico) add(el,icon(ico)); add(el,h('span','',label)); el.addEventListener('click',fn); return el;
  }
  function iconButton(label,fn,name,cls) {
    var el=h('button','icon-btn'+(cls?' '+cls:'')); el.type='button'; el.title=label; el.setAttribute('aria-label',label);
    el.addEventListener('click',fn);
    var mark=name==='star'?(cls==='favorite'?'favorite-on':'favorite-off'):name==='close'?'close':null;
    return add(el,mark&&VIS.symbols[mark]?h('span','symbol',VIS.symbols[mark]):icon(name));
  }
  function link(label,hash,cls,ico) {
    var el=h('a',cls||'btn'); el.href=hash; if(ico) add(el,icon(ico)); return add(el,h('span','',label));
  }
  function markedButton(label,pressed,fn) {
    var el=button(label,fn,'chip'); el.setAttribute('aria-pressed',String(!!pressed)); return el;
  }
  function group(label) { var el=h('div','group'); el.setAttribute('role','group'); el.setAttribute('aria-label',label); return el; }
  function field(label,control) { return add(h('label','field'),h('span','',label),control); }
  function select(options,value,change) {
    var el=h('select');
    options.forEach(function(pair) { var opt=h('option','',pair[1]); opt.value=pair[0]; el.appendChild(opt); });
    el.value=value; if(change) el.addEventListener('change',function() { change(el.value); }); return el;
  }
  function input(type,value) { var el=h('input'); el.type=type;if(value!==undefined) el.value=value; return el; }
  function panel(title,cls) {
    var el=h('section','panel'+(cls?' '+cls:''));
    if (title) add(el,add(h('div','section-top'),h('h2','',title))); return el;
  }
  function head(title,intro,action) {
    var box=add(h('div','page-head'),add(h('div'),h('h1','',title),intro && h('p','soft',intro)),action);
    box.querySelector('h1').tabIndex=-1; return box;
  }
  function empty(title,message,action,ico) {
    return add(h('section','panel empty'),add(h('span','empty-icon'),icon(ico||'list')),h('h2','',title),h('p','soft',message),action);
  }
  function modelName(r){
    if(r.device==='POP')return 'Babolat POP';
    var labels=[r.racketModel,r.deviceModel,r.model,r.sourceModel];
    if(Array.isArray(r.legacyRecords))r.legacyRecords.forEach(function(record){if(isRecord(record)&&isRecord(record.session)){
      var src=record.session;labels.push(src.racket_model,src.device_model,src.model);
    }});
    return labels.some(function(value){return typeof value==='string'&&value.trim().toLowerCase()==='babolat pure drive play';})?'Babolat Pure Drive Play':'PLAY';
  }
  function model(r){return h('span','model'+(r.device==='POP'?' pop':''),modelName(r));}
  function metric(label,value,unit,foot,accent) {
    var dd=h('dd','',value);
    if(unit && value!=='—'){add(dd,h('small','','\u00a0'+unit));dd.setAttribute('aria-label',value+' '+unit);}
    var part=h('div','metric'+(accent ? ' accent':'')); add(part,h('dt','',label),dd);
    if(foot) add(part,h('dd','aside',foot)); return part;
  }
  function metrics() { var box=h('dl','metrics'); for(var i=0;i<arguments.length;i++) add(box,arguments[i]); return box; }
  function clockLabel(seconds) {
    if (!finite(seconds)) return '—';
    var whole=Math.floor(seconds), hours=Math.floor(whole/3600), mins=Math.floor(whole%3600/60);
    return (hours ? hours+':'+two(mins) : String(mins))+':'+two(whole%60);
  }
  function route() {
    var parts=location.hash.slice(1).replace(/^\/+/,'').split('?'),hash=parts[0].split('/'),page=hash[0];
    if(!page&&!nativeStore&&window.TennisTraceExamples&&location.search){
      var linkQuery=new URLSearchParams(location.search),requested=(linkQuery.get('example')||'').toLowerCase();if(requested==='1')requested='play';
      if(requested==='play'||requested==='pop'){
        var ref=window.TennisTraceExamples[requested],section=linkQuery.get('tab')||linkQuery.get('section')||'overview',shot=linkQuery.get('shot')||'0';
        if(section==='piq')section='piqTab';
        return {page:'sessions',id:ref.id,example:ref,exampleKey:requested,tab:TABS.concat(['shots','piqTab']).indexOf(section)>=0?section:'overview',
          shot:/^\d+$/.test(shot)?Number(shot):0,exampleLang:LANGS.indexOf(linkQuery.get('lang'))>=0?linkQuery.get('lang'):null,kind:validReportScope(linkQuery.get('kind'))?linkQuery.get('kind'):'all'};
      }
    }
    if(page==='example'&&!nativeStore&&window.TennisTraceExamples&&['play','pop'].indexOf(hash[1])>=0){
      var q=new URLSearchParams(parts[1]||''),example=window.TennisTraceExamples[hash[1]];
      return {page:'sessions',id:example.id,example:example,exampleKey:hash[1],tab:TABS.concat(['shots','piqTab']).indexOf(hash[2])>=0?hash[2]:'overview',shot:/^\d+$/.test(hash[3]||'')?Number(hash[3]):0,
        exampleLang:LANGS.indexOf(q.get('lang'))>=0?q.get('lang'):null,kind:validReportScope(q.get('kind'))?q.get('kind'):'all'};
    }
    if(page==='session' && hash[1]) {
      try { return {page:'sessions',id:decodeURIComponent(hash[1]),tab:TABS.concat(['shots','piqTab']).indexOf(hash[2])>=0 ? hash[2]:'overview',shot:/^\d+$/.test(hash[3]||'') ? Number(hash[3]):0}; } catch (_) {}
    }
    if(page==='about'||page==='data'&&hash[1]==='about')return {page:'data',id:null,about:true};
    return {page:['sessions','sync','trends','data'].indexOf(page)>=0?page:'sessions',id:null};
  }
  function isExample(id){return !nativeStore&&window.TennisTraceExamples&&(id===window.TennisTraceExamples.play.id||id===window.TennisTraceExamples.pop.id);}
  function exampleLink(key,tab,shot,kind,language){return '#example/'+key+'/'+(tab||'overview')+(shot?'/'+shot:'')+'?lang='+encodeURIComponent(language||prefs.language)+'&kind='+encodeURIComponent(kind||'all');}
  function reportLink(id,tab,shot) { if(isExample(id))return exampleLink(id===window.TennisTraceExamples.play.id?'play':'pop',tab,shot,state.reportKind);
    return '#session/'+encodeURIComponent(id)+(tab && tab!=='overview'?'/'+tab:'')+(shot?'/'+shot:''); }
  var toastTimer=null;
  function notify(message,error) {
    var wrap=clear(document.getElementById('messages')); if(toastTimer) clearTimeout(toastTimer);
    var box=h('div','notice'+(error?' error':'')), msg=h('p','notice-body',message); msg.setAttribute('role',error?'alert':'status');
    add(wrap,add(box,msg,iconButton(t('close'),function() { clear(wrap); },'close')));
    if(!error) toastTimer=setTimeout(function() { clear(wrap); },8500);
  }
  var dialogActive=null,dialogSequence=0,pendingDialogPop=null;
  var choices=window.TennisTraceChoices && window.TennisTraceChoices.install(t,dialogHistory);
  function dialogHistory(){return !nativeStore&&window.history&&typeof window.history.pushState==='function'?window.history:null;}
  function markDialogHistory(){
    var hist=dialogHistory();if(!hist)return null;
    try{
      var current=hist.state||{};
      if(current.tennisDialog)return current.tennisDialog;
      var token=++dialogSequence;hist.pushState(Object.assign({},current,{tennisDialog:token}),'');return token;
    }catch(_){return null;}
  }
  function closeDialog(keepHistory,afterClose) {
    if(!dialogActive) return;
    var active=dialogActive; dialogActive=null;
    document.removeEventListener('keydown',active.key,true);
    clear(document.getElementById('modal-root')); document.body.classList.remove('modal-open');
    document.querySelector('.shell').removeAttribute('aria-hidden');
    if(active.focus && document.contains(active.focus)) active.focus.focus();
    var hist=dialogHistory();
    if(keepHistory!==true&&active.token&&hist&&hist.state&&hist.state.tennisDialog===active.token){
      if(typeof afterClose==='function')window.addEventListener('popstate',afterClose,{once:true});
      pendingDialogPop=active.token;hist.back();
    }else if(typeof afterClose==='function')afterClose();
  }
  function dialog(title,content,onCancel,initialSelector) {
    var prev=dialogActive?dialogActive.focus:document.activeElement;
    if(dialogActive)closeDialog(true);
    var overlay=h('div','overlay'), box=h('section','dialog');
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','dialog-title'); box.tabIndex=-1;
    var heading=h('h2','',title); heading.id='dialog-title';
    add(box,heading,content); add(document.getElementById('modal-root'),add(overlay,box));
    document.querySelector('.shell').setAttribute('aria-hidden','true'); document.body.classList.add('modal-open');
    var dismiss=onCancel||closeDialog;
    function keys(e) {
      if(choices&&choices.isOpen())return;
      if(e.key==='Escape') { e.preventDefault(); dismiss(); return; }
      if(e.key!=='Tab') return;
      var nodes=Array.prototype.filter.call(box.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled):not([aria-hidden="true"]),textarea:not(:disabled),summary,[tabindex="0"]'),function(el){return el.getClientRects().length>0;});
      if(!nodes.length) {e.preventDefault();box.focus();return;}
      if(e.shiftKey && (document.activeElement===nodes[0] || document.activeElement===box)) { e.preventDefault(); nodes[nodes.length-1].focus(); }
      else if(!e.shiftKey && document.activeElement===nodes[nodes.length-1]) { e.preventDefault(); nodes[0].focus(); }
    }
    dialogActive={focus:prev,key:keys,dismiss:dismiss,token:markDialogHistory()}; document.addEventListener('keydown',keys,true);
    (box.querySelector(initialSelector||'[data-initial]')||box).focus(); return box;
  }
  function ask(title,body,okLabel,action,danger) {
    var cancel=button(t('cancel'),closeDialog,'btn subtle'); cancel.setAttribute('data-initial','');
    var confirm=button(okLabel,async function() {
      confirm.disabled=true; cancel.disabled=true;
      try { await action(); closeDialog(); }
      catch(e) { closeDialog(); notify(describe(e),true); }
    },'btn '+(danger?'danger':'primary'));
    dialog(title,add(h('div','stack'),h('p','soft',body),add(h('div','button-row'),cancel,confirm)));
  }
  function setPref(key,v) {
    prefs[key]=v; var problem=false;
    try { localStorage.setItem('tennis-trace.preferences.1',JSON.stringify(prefs)); } catch (_) { problem=true; }
    draw(); if(problem) notify(t('errPrefs'),true);
  }
  function withFlag(current,key,val) {
    var row=copyRecord(current); row[key]=val;
    var flags=Array.isArray(row.journalEditedFields) ? row.journalEditedFields.slice():[];
    if(flags.indexOf(key)<0) flags.push(key); row.journalEditedFields=flags; return row;
  }
  async function toggleFav(id) {
    try { await editRow(id,function(r){ return withFlag(r,'favorite',!r.favorite); }); await refresh(); }
    catch(e) { notify(describe(e),true); }
  }
  function favoritesButton(r) {
    var el=iconButton(t(r.favorite?'unfavorite':'favorite'),function(){toggleFav(r.id);},'star',r.favorite?'favorite':'');
    el.setAttribute('aria-pressed',String(!!r.favorite));return el;
  }
  function recent(rows) {
    return rows.map(function(row,i){return {row:row,d:validDate(row.started),index:i};}).sort(function(a,b){
      if(a.d && b.d) return b.d-a.d || a.index-b.index;
      return a.d ? -1 : b.d ? 1 : a.index-b.index;
    }).map(function(x){return x.row;});
  }
  function isSensorIdle(r) {
    if(r.sensorIdle!==true||r.device!=='PLAY'||r.rowCount!==0)return false;
    if(r.checksumVerified!==true&&r.sourceChecksumVerified!==true)return false;
    if(r.shots>0||r.markerCount>0||r.unknownCount>0)return false;
    return ![r.strokes,r.markers,r.unknownEvents].some(function(events){return Array.isArray(events)&&events.length>0;});
  }
  function inWorkoutHistory(r) {
    if(!isSensorIdle(r))return true;
    return r.favorite===true||r.mode==='match'||(Array.isArray(r.sets)&&r.sets.length>0)||
      (Array.isArray(r.journalEditedFields)&&r.journalEditedFields.length>0)||
      ['notes','partner','opponent','opponent2','surface','venue','feeling'].some(function(k){return typeof r[k]==='string'&&r[k].trim().length>0;});
  }
  function visibleRows() {
    return recent(state.rows.filter(function(r){
      if(state.filter!=='emptyFilter'&&!inWorkoutHistory(r))return false;
      if(state.filter==='favorites' && !r.favorite) return false;
      var amount=sessionShots(r);if(state.filter==='hits'&&!(amount>0))return false;
      if(state.filter==='emptyFilter'&&amount!==0)return false;
      if(state.from || state.until) {
        var date=validDate(r.started); if(!date) return false; var day=localDay(date);
        if((state.from && day<state.from)||(state.until && day>state.until)) return false;
      }
      return true;
    }));
  }
  function sessionShots(r){
    var list=strokes(r);
    if(r.device==='POP')return popSequenceInfo(r).total;
    if(natural(r.rowCount)&&natural(r.markerCount)&&natural(r.unknownCount)){
      var recognized=counts(list,'kind',KINDS).total;
      if(r.rowCount===recognized+r.markerCount+r.unknownCount)return recognized;
    }
    if(natural(r.shots))return r.shots;
    if(isSensorIdle(r))return 0;
    var known=r.device==='PLAY'?counts(list,'kind',KINDS).total:list.length;
    return known||null;
  }
  function popKindCount(pop,kind){
    var field=kind==='serve'?'serves_count':kind==='dropShot'?'drop_count':kind+'_count';
    var count=pop[field];
    if(!natural(count)&&kind==='dropShot')count=pop.dropShot_count;
    return natural(count)?count:null;
  }
  function popKinds(r){
    var list=strokes(r),pop=isRecord(r.pop)?r.pop:{},sequence=popSequenceInfo(r);
    var individual=sequence.complete?counts(list,'kind',KINDS):null,values=Object.create(null);
    KINDS.forEach(function(k){
      var recorded=popKindCount(pop,k);
      if(recorded!==null)values[k]=recorded;
      else if(individual)values[k]=individual.values[k];
    });
    return {values:values,total:sequence.total,complete:sequence.complete};
  }
  function popSpinStats(r,kind,selected){
    var pop=isRecord(r.pop)?r.pop:{},summary=popKinds(r);
    var scope=kind==='all'?summary.total:summary.values[kind],values=Object.create(null);
    REPORT_SPINS.forEach(function(k){values[k]=0;});
    var rows=parsedValue(pop.activity_statistics_spin_json),sum=0,fields=0;
    if(Array.isArray(rows))rows.forEach(function(row){
      if(!isRecord(row)||!natural(row.count))return;
      if(kind!=='all'&&kind.toLowerCase()!==String(row.motionType||'').trim().toLowerCase())return;
      values[popArchiveSpin(row.spinType)]+=row.count;sum+=row.count;fields++;
    });
    if(fields){
      if(natural(scope)&&sum>scope)return {values:values,total:null,scope:scope,known:null,source:'inconsistent'};
      var total=natural(scope)?scope:sum;
      values.unclassified+=total-sum;
      return {values:values,total:total,scope:total,known:total-values.unclassified-values.withSpin,source:'archive'};
    }
    if(summary.complete&&(!natural(scope)||scope===selected.length)){
      selected.forEach(function(stroke){values[spinKey(stroke)]++;});
      return {values:values,total:selected.length,scope:selected.length,known:selected.length-values.unclassified-values.withSpin,source:'motion'};
    }
    return {values:values,total:null,scope:natural(scope)?scope:null,known:null,source:selected.length?'partial':'missing'};
  }
  function totals(rows) {
    var result={count:rows.length,shots:0,shotN:0,seconds:0,secN:0,matchedShots:0,matchedTime:0,matchedN:0};
    rows.forEach(function(r){
      var shotCount=sessionShots(r);if(natural(shotCount)){result.shots+=shotCount;result.shotN++;}
      if(finite(r.seconds)){result.seconds+=r.seconds;result.secN++;}
      if(natural(shotCount)&&finite(r.seconds)&&r.seconds>0){result.matchedShots+=shotCount;result.matchedTime+=r.seconds;result.matchedN++;}
    }); return result;
  }
  function totalMetrics(rows) {
    var v=totals(rows);
    function coverage(sample){return sample===v.count?'':t('fromSessions',{n:n(sample),total:n(v.count)});}
    return metrics(metric(t('sessionsCount'),n(v.count),'','',true),metric(t('shots'),v.shotN || !v.count ? n(v.shots):'—','',coverage(v.shotN)),
      metric(t('courtTime'),v.secN || !v.count ? duration(v.seconds):'—','',coverage(v.secN)));
  }
  function sessionItem(r,selection) {
    var row=h('li','session-row'),d=validDate(r.started),title=dateText(d,false),clock=dateClock(r),shots=sessionShots(r);
    var description=[title,clock,r.device,natural(shots)?countNoun(shots,'shots'):''].filter(Boolean).join(' · ');
    var a=h(selection?'label':'a','open-session');
    if(selection) {
      var chk=input('checkbox'); chk.id='pick-'+encodeURIComponent(r.id); a.htmlFor=chk.id;
      chk.checked=state.selection.has(r.id); chk.setAttribute('aria-label',t('select')+' · '+description);
      chk.onchange=function(){if(chk.checked)state.selection.add(r.id);else state.selection.delete(r.id);draw();};
      add(row,add(h('label','check-wrap'),chk));
    } else {
      a.href=reportLink(r.id); a.setAttribute('aria-label',t('detail')+' · '+description);
    }
    var day=h('span','date-stamp');
    add(day,h('strong','',d?n(d.getDate()):'—'),h('small','',d?d.toLocaleDateString(prefs.language,{weekday:'short'}):''));
    var meta=add(h('span','row-meta'),h('span','',modelName(r)));
    var briefScore=r.sets&&r.sets.length?r.sets.map(setScoreText).join(', '):'';
    var main=add(h('span','session-main'),h('span','session-title',clock||title),meta);
    if(r.mode==='match')add(main,h('span','scored-line',t(r.mode)+(briefScore?' · '+briefScore:'')));
    add(a,day,main,add(h('span','row-amount'),h('strong','',countNoun(shots,'shots')),h('small','',clockLabel(r.seconds))));
    if(!selection){
      var timer=null,longPressed=false;
      function stop(){if(timer!==null)window.clearTimeout(timer);timer=null;}
      function choose(){stop();longPressed=true;state.selecting=true;state.selection=new Set([r.id]);draw();}
      a.addEventListener('pointerdown',function(e){if(e.button===0){longPressed=false;timer=window.setTimeout(choose,550);}});
      ['pointerup','pointercancel','pointerleave'].forEach(function(k){a.addEventListener(k,stop);});
      a.addEventListener('contextmenu',function(e){e.preventDefault();choose();});
      a.addEventListener('click',function(e){if(longPressed)e.preventDefault();});
    }
    if(!selection&&r.favorite)add(meta,h('span','saved-star',VIS.symbols['favorite-on']||'★'));
    if(!selection)add(a,h('span','row-chevron',VIS.symbols.next||'›'));return add(row,a);
  }
  function resetFilters() { state.filter='all';state.from='';state.until='';state.dateOpen=false; state.selection.clear(); draw(); }
  function sessionsPage(view) {
    var opt=state.rows.length ? button(t(state.selecting?'done':'select'),function(){ state.selecting=!state.selecting;state.selection.clear();draw(); },'btn subtle','list'):null;
    add(view,head(t('sessions'),'',guideButton('sessions')));
    var list=visibleRows(), stack=h('div','stack');
    add(view,stack);
    if(!state.rows.length) {
      var welcome=h('section','history-total first-session');add(stack,add(welcome,h('h2','',t('firstSessionTitle')),h('p','soft',t('firstSessionHelp')),link(t('connectDevice'),'#sync','btn primary')));
      if(!nativeStore&&window.TennisTraceExamples)add(stack,link(t('exploreExample'),exampleLink('play','overview'),'text-link'));return;
    }
    var filtered=state.filter!=='all'||!!state.from||!!state.until;
    var invalidRange=state.from&&state.until&&state.from>state.until;
    if(!invalidRange)add(stack,historyTotals(list,filtered));
    if(opt){opt.id='history-select-mode';opt.disabled=!state.selecting&&!list.length;}
    var controls=panel('','controls history-controls'), filterRow=h('div','filter-row'), g=group(t('sessions'));
    ['all','hits','emptyFilter','favorites'].forEach(function(k){var chip=markedButton(k==='favorites'?(VIS.symbols['favorite-on']||'★'):t(k),state.filter===k,function(){state.filter=k;state.selection.clear();draw();});
      chip.id='history-filter-'+k;
      if(k==='favorites'){chip.setAttribute('aria-label',t(k));chip.title=t(k);chip.classList.add('star-filter');}add(g,chip);});
    var dates=button((state.dateOpen?'▾ ':'▸ ')+t('dates'),function(){state.dateOpen=!state.dateOpen;draw();},'btn '+(state.from||state.until?'':'subtle'));
    dates.setAttribute('aria-expanded',String(state.dateOpen)); dates.id='date-switch';add(filterRow,g);add(controls,filterRow,add(h('div','line-top date-toggle'),dates,opt));
    if(state.dateOpen){
      var start=input('date',state.from), end=input('date',state.until); start.id='filter-from';end.id='filter-through';
      if(state.until)start.max=state.until;
      if(state.from)end.min=state.from;
      if(invalidRange)[start,end].forEach(function(el){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','history-date-error');});
      start.onchange=function(){state.from=start.value;state.selection.clear();draw();}; end.onchange=function(){state.until=end.value;state.selection.clear();draw();};
      add(controls,add(h('div','date-editor'),field(t('from'),start),field(t('until'),end),button(t('reset'),resetFilters,'btn subtle')));
    } else if(state.from || state.until) add(controls,h('p','aside',(state.from||'…')+' – '+(state.until||'…')));
    add(stack,controls);
    if(invalidRange){var error=h('p','editor-error',t('invalidRange'));error.id='history-date-error';add(stack,error);return;}
    if(state.selecting){
      var shownIds=new Set(list.map(function(r){return r.id;}));
      state.selection.forEach(function(id){if(!shownIds.has(id))state.selection.delete(id);});
      var allChosen=list.length>0 && list.every(function(r){return state.selection.has(r.id);});
      var remove=button(t('delete'),function(){
        var ids=new Set(state.selection);
        ask(t('deleteTitle'),t('deleteBody',{n:n(ids.size)}),t('delete'),async function(){
          var total=await removeRows(ids);state.selection.clear();state.selecting=false;await changed(); notify(t('deleted',{n:n(total)}));
        },true);
      },'btn danger','delete');remove.disabled=!state.selection.size;
      add(stack,add(h('div','button-row'),h('strong','',t('selected',{n:n(state.selection.size)})),button(t(allChosen?'clearSelection':'selectShown'),function(){
        if(allChosen)state.selection.clear();else list.forEach(function(r){state.selection.add(r.id);});draw();
      },'btn subtle'),remove));
    }
    if(!list.length&&!filtered){
      add(stack,empty(t('idleHistory'),t('idleHistoryHelp'),button(t('emptyFilter'),function(){state.filter='emptyFilter';draw();},'btn subtle')));return;
    }
    if(!list.length){add(stack,empty(t('noneFound'),t('noneFoundBody'),button(t('reset'),resetFilters,'btn subtle')));return;}
    var groupKey=null,ul=null;
    list.forEach(function(r){
      var d=validDate(r.started),key=d?localDay(d).slice(0,7):'?';
      if(key!==groupKey){groupKey=key;add(stack,h('h2','month-title',d?d.toLocaleDateString(prefs.language,{month:'long',year:'numeric'}):t('unknownDate')));ul=h('ul','session-list');add(stack,ul);}
      add(ul,sessionItem(r,state.selecting));
    });
  }
  var channel;
  try { if(!nativeStore && typeof BroadcastChannel==='function') { channel=new BroadcastChannel('tennis-trace-updates.1'); channel.onmessage=function(){refresh();}; } } catch(_) {}
  async function changed() { await refresh(); if(channel) channel.postMessage(1); }
  function readingValue(s,field){
    if(!isRecord(s))return null;
    if(field==='speedKmh'||field==='sourceSpeedKmh'){
      if(field==='speedKmh'&&s.kind!=='serve')return null;
      return globalThis.TennisTracePlayFormat.recordedSpeedKmh(s);
    }
    var value=field==='rpm'?(finite(s.rpm)&&s.rpm>0?s.rpm:s.spinRpm):s[field];
    if(!finite(value))return null;
    if((field==='spinRpm'||field==='rpm')&&value<=0)return null;
    if((field==='powerPct'||field==='spinPct'||field==='movementScore')&&(value<0||value>100))return null;
    if((field==='racketSpeedKmh'||field==='smoothness'||field==='intensity')&&value<0)return null;
    return value;
  }
  function measured(list,field){
    var sum=0,count=0,max=null;
    list.forEach(function(s){var v=readingValue(s,field);if(v===null)return;sum+=v;count++;if(max===null||v>max)max=v;});
    return {count:count,mean:count?sum/count:null,max:max};
  }
  function nonnegative(v){return finite(v)&&v>=0?v:null;}
  function piqValue(v,limit){return finite(v)&&v>=0&&v<=limit?v:null;}
  function archivedPiq(r){
    var value=isRecord(r.pop)?piqValue(r.pop.piq_score,10000):null;
    return value!==null?value:piqValue(r.archivedPiq,10000);
  }
  var popSequenceCache=new WeakMap();
  function intactPopMotions(items){
    var ordinals=new Set(),rowIndices=new Set(),ids=new Set();
    for(var i=0;i<items.length;i++){
      var move=items[i];if(!isRecord(move)||!Object.keys(move).length)return false;
      if(move.ordinal!=null){
        if(!natural(move.ordinal)||move.ordinal<1||move.ordinal>items.length||ordinals.has(move.ordinal))return false;
        ordinals.add(move.ordinal);
      }
      if(move.rowIndex!=null){
        if(!natural(move.rowIndex)||rowIndices.has(move.rowIndex))return false;
        rowIndices.add(move.rowIndex);
      }
      var id=move.motionId!=null?move.motionId:move.id;
      if(id!=null){if(ids.has(id))return false;ids.add(id);}
    }
    return !ordinals.size||ordinals.size===items.length;
  }
  function popSequenceInfo(r){
    if(popSequenceCache.has(r))return popSequenceCache.get(r);
    var p=isRecord(r.pop)?r.pop:{},list=strokes(r),wire=isRecord(r.popWire)?r.popWire:null;
    var total=natural(p.total_shot_count)?p.total_shot_count:natural(r.shots)?r.shots:null;
    var wireOkay=!wire||wire.complete===true&&isRecord(wire.expected)&&natural(wire.expected.motions)&&
      wire.receivedMotions===wire.expected.motions&&Array.isArray(wire.issues)&&!wire.issues.length;
    if(wire&&wireOkay&&!natural(p.total_shot_count)){
      var checked=typeof window.verifiedPopMotionCount==='function'?window.verifiedPopMotionCount(r,list):null;
      wireOkay=checked!==null&&(total===null||total===checked);
      if(total===null)total=checked;
    }
    if(total===null){
      var countsByKind=KINDS.map(function(kind){return popKindCount(p,kind);});
      if(countsByKind.every(natural))total=countsByKind.reduce(function(a,b){return a+b;},0);
    }
    var original=parsedValue(p.motions||p.strokes);
    if(!Array.isArray(original)||!original.length)original=r.strokes;
    var complete=total!==null&&total===list.length&&wireOkay&&(!wire||wire.receivedMotions===total)&&intactPopMotions(list)&&
      (!Array.isArray(original)||original.length===total&&intactPopMotions(original));
    var result={total:total,complete:complete};popSequenceCache.set(r,result);return result;
  }
  function popSpeedStat(r,kind,stat){
    var p=isRecord(r.pop)?r.pop:{},value;
    if(kind==='all'){
      value=nonnegative(p[stat+'_racket_speed']);
      if(stat==='max'&&value===null){
        var byKind=KINDS.map(function(k){return popSpeedStat(r,k,'max');}).filter(finite);
        return byKind.length?Math.max.apply(null,byKind):null;
      }
    }else{
      value=nonnegative(p[stat+'_'+kind+'_speed']);
      if(value===null)value=nonnegative(p[kind+'_'+stat+'_speed']);
    }
    return value===null?null:value*3.6;
  }
  function popSpeedSummary(r,kind,list){
    var p=isRecord(r.pop)?r.pop:{},sequence=popSequenceInfo(r),local=measured(list,'racketSpeedKmh');
    var total=kind==='all'?sequence.total:popKindCount(p,kind);
    if(total===null&&sequence.complete&&strokes(r).every(function(s){return KINDS.indexOf(s.kind)>=0;}))total=list.length;
    var complete=sequence.complete&&list.length===total&&local.count===total;
    var mean=popSpeedStat(r,kind,'avg'),max=popSpeedStat(r,kind,'max');
    return {mean:mean!==null?mean:complete?local.mean:null,max:max!==null?max:complete?local.max:null,
      local:local,total:total,complete:complete};
  }
  function popPeak(r){
    var saved=popSpeedStat(r,'all','max');
    return saved!==null?saved:popSpeedSummary(r,'all',strokes(r)).max;
  }
  function motionSpeedCoverage(count,stored,total){
    var known=natural(total)&&stored<=total;
    return t(known?'popSpeedCoverage':'popStoredSpeedCoverage',{n:n(count),total:n(known?total:stored)});
  }
  function hitGroup(r){
    var list=strokes(r);return r.device==='PLAY'?list.filter(function(s){return KINDS.indexOf(s.kind)>=0;}):list;
  }
  function validPlayTime(event,seconds,latest){
    return event.timeTrusted!==false && finite(event.at) && event.at>=0 && event.at>=latest && (!finite(seconds)||event.at<=seconds);
  }
  function playTimes(list,seconds){
    var valid=new Set(),latest=-1;
    list.forEach(function(s){if(KINDS.indexOf(s.kind)<0||!validPlayTime(s,seconds,latest))return;
      latest=s.at;valid.add(s);
    });return valid;
  }
  function counts(list,key,choices) {
    var result=Object.create(null), total=0; choices.forEach(function(k){result[k]=0;});
    list.forEach(function(s){var v=s[key];if(own(result,v)){result[v]++;total++;}});return {values:result,total:total};
  }
  function impactCounts(list){
    var located=counts(list,'zone',ZONES);
    return {values:located.values,total:list.length,unknown:list.length-located.total};
  }
  function table(headers,rows) {
    var el=h('table','chart-table'), th=h('tr');headers.forEach(function(s){var cell=h('th');cell.scope='col';if(s&&typeof s==='object'&&s.nodeType)add(cell,s);else cell.textContent=s;add(th,cell);});
    add(el,add(h('thead'),th));var body=h('tbody');
    rows.forEach(function(values){var line=h('tr');values.forEach(function(value){var cell=h('td');if(value && typeof value==='object' && value.nodeType) add(cell,value);else cell.textContent=value;add(line,cell);});add(body,line);});
    return add(h('div','table-wrap'),add(el,body));
  }
  function noDetails(r) {return h('p','soft',t(r.device==='PLAY'&&r.raw&&r.checksumVerified!==true&&!r.rowCount?'errStoredReader':'detailMissing'));}
  function countNoun(value,type){
    if(!finite(value))return '—';
    var count=n(value),word;
    if(prefs.language==='ru'){
      var one=value%10===1 && value%100!==11,few=value%10>=2&&value%10<=4&&(value%100<12||value%100>14);
      var forms=type==='hits'?['попадание','попадания','попаданий']:['удар','удара','ударов'];word=forms[one?0:few?1:2];
    }else if(prefs.language==='es')word=type==='hits'?(value===1?'impacto':'impactos'):(value===1?'golpe':'golpes');
    else word=type==='hits'?(value===1?'hit':'hits'):(value===1?'shot':'shots');return count+' '+word;
  }
  var playSides={volleyForehand:['volley','forehand'],volleyBackhand:['volley','backhand'],dropShotForehand:['dropShot','forehand'],dropShotBackhand:['dropShot','backhand']};
  function validReportScope(k){return KINDS.indexOf(k)>=0 || own(playSides,k);}
  function scopeSide(k){return own(playSides,k)?playSides[k][1]:k;}
  function matchesScope(s,k){
    if(k==='all')return true;
    if(!own(playSides,k))return s.kind===k;
    var pair=playSides[k],side=s.side || (s.kindCode===6||s.kindCode===8?'forehand':s.kindCode===7||s.kindCode===9?'backhand':null);
    return s.kind===pair[0] && side===pair[1];
  }
  function selectReportKind(v){
    state.reportKind=v;state.impactZone='center';
    var loc=route();
    if(loc.example){
      var hash=exampleLink(loc.exampleKey,loc.tab,loc.shot,v);
      if(location.hash!==hash){replaceRoute(hash);return;}
    }
    draw();
  }
  function steppedPicker(picker,id,label,previous,next){
    var option=picker.options[picker.selectedIndex],copy=h('span','stepped-copy');
    add(copy,h('span','stepped-name',option.dataset.label||option.textContent));
    if(option.dataset.countText)add(copy,h('span','stepped-divider',' · '),h('span','stepped-count',option.dataset.countText));
    var current=add(h('span','stepped-value'),copy),scope=field(label,picker);
    current.id=id+'-value';current.setAttribute('aria-hidden','true');picker.dataset.choiceCaption=current.id;
    scope.classList.add('stepped-field');scope.firstChild.className='sr-only';add(scope,current);
    function arrow(delta,key){
      var control=iconButton(t(key),function(){
        picker.selectedIndex=(picker.selectedIndex+delta+picker.options.length)%picker.options.length;
        picker.dispatchEvent(new Event('change',{bubbles:true}));
      },'back','stepped-arrow');
      control.id=id+(delta<0?'-prev':'-next');control.setAttribute('aria-describedby',current.id);return control;
    }
    var controls=group(label);controls.className='stepped-picker';
    return add(controls,arrow(-1,previous),scope,arrow(1,next));
  }
  function kindSelect(r,id){
    var list=hitGroup(r),amounts=counts(list,'kind',KINDS).values,total=list.length;
    if(r.device==='POP'){var scope=popKinds(r);amounts=scope.values;total=scope.total;}
    var picker=select([],'',selectReportKind);picker.id='report-kind';
    function addKind(k,count,knownSides){
      var label=t(k==='all'?'allStrokes':k),suffix=knownSides?' / '+n(knownSides):'',countText=countNoun(count,'shots')+suffix;
      var option=h('option','',label+' · '+countText);option.value=k;
      option.dataset.label=label;option.dataset.count=n(count)+suffix;option.dataset.countText=countText;
      if(own(playSides,k))option.dataset.subtype='true';
      add(picker,option);
    }
    addKind('all',total);
    KINDS.forEach(function(k){
      addKind(k,amounts[k]);
      if(r.device!=='PLAY'||(k!=='volley'&&k!=='dropShot'))return;
      var family=list.filter(function(s){return s.kind===k;});
      var sided=family.filter(function(s){return s.side==='forehand'||s.side==='backhand'||[6,7,8,9].indexOf(s.kindCode)>=0;}).length;
      Object.keys(playSides).forEach(function(side){
        if(playSides[side][0]!==k)return;
        var matched=family.filter(function(s){return matchesScope(s,side);}).length;
        var count=sided>0||family.length===0?matched:null;
        addKind(side,count,sided<family.length?sided:0);
      });
    });
    picker.value=state.reportKind;
    var controls=steppedPicker(picker,id,t('strokeFilter'),'previousStrokeType','nextStrokeType');
    controls.classList.add('report-scope');return controls;
  }
  function chosenStrokes(r){var list=hitGroup(r);return state.reportKind==='all'?list:list.filter(function(s){return matchesScope(s,state.reportKind);});}
  function setScoreText(s){
    var games=n(s.us)+':'+n(s.them);
    if(natural(s.tiebreakUs)&&natural(s.tiebreakThem))return games+' ('+n(s.tiebreakUs)+'–'+n(s.tiebreakThem)+')';
    var single=typeof s.score==='string'&&/^\s*(\d+)\s*[:–-]\s*(\d+)\s*\(\s*(\d+)\s*\)\s*$/.exec(s.score);
    return single&&+single[1]===s.us&&+single[2]===s.them?games+'('+single[3]+')':games;
  }
  function showScores(r){
    var sets=Array.isArray(r.sets)?r.sets:[],row=h('button','scores-summary');row.type='button';
    add(row,h('span','',t('setResults')),h('strong','',sets.map(setScoreText).join('  ')),h('span','',VIS.symbols.next||'›'));
    row.addEventListener('click',function(){
      var ul=h('ul','score-list');
      sets.forEach(function(s,i){
        var names=[];['partner','opponent','opponent2'].forEach(function(k){if(s[k])names.push(t(k)+' · '+s[k]);});
        add(ul,add(h('li','score-line'),add(h('div','line-top'),h('span','',t('set',{n:n(i+1)})),h('strong','score-pair',setScoreText(s))),names.length&&h('p','aside',names.join(' / '))));
      });reportDialog(t('setResults'),ul);
    });return row;
  }
  function overview(r,body) {
    var list=strokes(r),speed=measured(list.filter(function(s){return s.kind==='serve';}),'speedKmh'),pop=isRecord(r.pop)?r.pop:{};
    add(body,metrics(metric(t('totalShots'),n(sessionShots(r)),'','',true),metric(t('recordDuration'),clockLabel(r.seconds)),r.device==='POP'?metric(t('piqMaximum'),n(piqValue(pop.max_piq_score,10000)),t('scoreUnit')):metric(t('maxServeShort'),showSpeed(speed.max),t(speedUnit()))));
    var grid=h('div','report-grid');add(body,grid);
    if(r.device==='PLAY'&&list.length)add(grid,centerHero(r));
    if(r.device==='POP'&&r.sets&&r.sets.length)add(grid,showScores(r));
    if(list.length||r.device==='POP'&&KINDS.some(function(k){return popKindCount(pop,k)!==null;}))add(grid,breakdownTiles(r,list));
    else add(grid,add(panel(t('recorded'),'wide'),noDetails(r)));
    if(r.device==='POP'&&!list.length&&!KINDS.some(function(k){return popKindCount(pop,k)!==null;}))popOverview(r,grid);
    if(r.device==='PLAY'&&r.sets&&r.sets.length)add(grid,showScores(r));
    if(r.notes) add(grid,add(panel(t('notes')),h('p','note',r.notes)));
  }
  var racketSeq=0;
  // Four sectors between the round centre and the elliptical frame, in racket coordinates.
  var stringSectors={
    head:'M48.5 42.5 A54.5 64.2 0 0 1 131.5 42.5 L108 66 A25.5 25.5 0 0 0 72 66 Z',
    right:'M131.5 42.5 A54.5 64.2 0 0 1 131.5 125.5 L108 102 A25.5 25.5 0 0 0 108 66 Z',
    handle:'M131.5 125.5 A54.5 64.2 0 0 1 48.5 125.5 L72 102 A25.5 25.5 0 0 0 108 102 Z',
    left:'M48.5 125.5 A54.5 64.2 0 0 1 48.5 42.5 L72 66 A25.5 25.5 0 0 0 72 102 Z'
  };
  function impactFill(hits,total){
    if(!hits)return '#0b2030';
    // Keep the scale fixed across shots and expand small shares near the rim.
    var intensity=Math.log1p(32*hits/total)/Math.log(33);
    return 'hsl(201, 94%, '+(8+80*intensity)+'%)';
  }
  function racket(c,interactive,forceKind){
    var kind=scopeSide(forceKind||state.reportKind),side=kind==='forehand'||kind==='backhand',hand=prefs.hand==='left'?-1:1;
    var angle=side?(kind==='forehand'?90:-90)*hand:0,id='strings-'+(++racketSeq);
    var el=svg('svg',{viewBox:side?'-36 75 252 124':'28 12 124 250',class:'impact-art'+(side?' transverse':''),preserveAspectRatio:'xMidYMid meet',
      role:interactive?'group':'img','aria-label':t('zoneMap')+' · '+t(prefs.hand==='left'?'leftHand':'rightHand')});
    var title=svg('title');title.textContent=t('zoneHint');add(el,title);
    var clip=svg('clipPath',{id:id});add(clip,svg('ellipse',{cx:90,cy:84,rx:54.5,ry:64.2}));add(el,add(svg('defs'),clip));
    var g=svg('g',{transform:'rotate('+angle+' 90 137)'}),net=svg('g',{'clip-path':'url(#'+id+')'});
    add(g,svg('path',{d:'M48 124 Q64 151 85 176 H95 Q116 151 132 124 L128 128 Q110 159 90 169 Q70 158 52 128 Z',fill:'#718b99',stroke:'#9baeb7','stroke-width':.8}));
    add(g,svg('rect',{x:83.8,y:175.5,width:12.4,height:80.5,rx:2,fill:'#3c5363',stroke:'#829aa7','stroke-width':.85}));
    for(var grip=180;grip<254;grip+=6)add(g,svg('path',{d:'M84.6 '+grip+'l10.7 -3.4',stroke:'#91a5b0','stroke-width':.8}));
    add(g,svg('rect',{x:82.8,y:253,width:14.4,height:4,rx:1.6,fill:'#859aa7'}));
    add(g,svg('ellipse',{cx:90,cy:84,rx:56.2,ry:66.2,fill:'#1b3746',stroke:'#8c9fa7','stroke-width':2.8}));
    var points={center:[90,84],head:[90,39],handle:[90,129],left:[49,84],right:[131,84]};
    var pins=svg('g',{'pointer-events':'none','aria-hidden':'true'}),outline;
    ZONES.forEach(function(z,i){
      var axis=z;
      if(side&&z==='left')axis='right';
      if(side&&z==='right')axis='left';
      var zone=svg('g',{'data-impact-zone':zoneKey(z,kind)});
      var surface=z==='center'?svg('circle',{cx:90,cy:84,r:25.5}):svg('path',{d:stringSectors[axis]});
      surface.setAttribute('class','impact-sector');
      surface.setAttribute('fill',impactFill(c.values[z],c.total));
      add(net,add(zone,surface));
      if(!interactive)return;
      var selected=(state.impactZone||'center')===z;
      zone.id='racket-zone-'+z;zone.setAttribute('role','button');zone.setAttribute('tabindex','0');zone.setAttribute('class','racket-zone');
      zone.setAttribute('aria-label',zoneLabel(z,kind)+' · '+t('ofTotalHits',{hits:countNoun(c.values[z],'hits'),total:n(c.total)}));
      zone.setAttribute('aria-pressed',String(selected));
      function choose(){state.impactZone=z;draw();}
      zone.addEventListener('click',choose);
      zone.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}});
      if(selected){outline=surface.cloneNode(false);outline.setAttribute('class','impact-selection');outline.setAttribute('aria-hidden','true');}
      var point=points[axis];
      var label=svg('text',{x:0,y:.5,'text-anchor':'middle','dominant-baseline':'central',class:'impact-pin-number',
        transform:'translate('+point[0]+' '+point[1]+') rotate('+(-angle)+')'});
      label.textContent=n(i+1);
      add(pins,label);
    });
    var lines='';for(var x=35;x<=146;x+=5.5)lines+='M'+x+' 16v137 ';for(var y=18;y<=151;y+=5.5)lines+='M33 '+y+'h114 ';
    add(net,svg('path',{d:lines,fill:'none',stroke:'#d4f0ff','stroke-width':.5,'stroke-opacity':.17,'pointer-events':'none','aria-hidden':'true'}));
    add(g,net);if(outline)add(g,outline);if(interactive)add(g,pins);
    return add(el,g);
  }
  function impactReport(r,body){
    var all=strokes(r);if(!all.length){add(body,add(panel(t('zoneMap')),noDetails(r)));return;}
    var list=chosenStrokes(r),c=impactCounts(list),sel=state.impactZone||'center',showHits=state.impactScale==='hits',side=['forehand','backhand'].indexOf(scopeSide(state.reportKind))>=0;
    var card=h('section','impact-card'+(side?' horizontal-map':''));card.setAttribute('aria-label',t('zoneMap'));
    var top=h('div','impact-top'),summary=h('div','impact-summary'),value=c.total?n(100*c.values[sel]/c.total,1)+'%':'—';
    summary.dataset.impactZone=zoneKey(sel);
    add(summary,h('span','map-kicker',sel==='center'?t('inStringsCenter'):zoneLabel(sel)),add(h('span','map-result'),
      h('strong','',value),h('span','',t('ofTotalHits',{hits:countNoun(c.values[sel],'hits'),total:n(c.total)}))));
    var unit=group(t('view'));unit.className='map-switch';
    var share=markedButton('%',!showHits,function(){state.impactScale='share';draw();});
    var hits=markedButton(t('shots'),showHits,function(){state.impactScale='hits';draw();});
    share.id='impact-scale-share';hits.id='impact-scale-hits';add(card,add(top,summary,add(unit,share,hits)));
    var zones=h('ol','map-zones');ZONES.forEach(function(z,i){
      var pick=h('button','map-zone-row');pick.type='button';pick.id='map-zone-'+z;pick.setAttribute('aria-pressed',String(z===sel));
      pick.dataset.impactZone=zoneKey(z);
      var amount=c.total?(showHits?n(c.values[z]):n(c.values[z]*100/c.total,1)+'%'):'—';
      pick.title=zoneLabel(z)+' · '+n(c.values[z])+' / '+n(c.total);pick.setAttribute('aria-label',pick.title);
      add(pick,h('span','zone-number',n(i+1)),h('span','zone-name',zoneLabel(z)),h('strong','zone-amount',amount));
      pick.onclick=function(){state.impactZone=z;draw();};add(zones,add(h('li'),pick));
    });
    add(card,add(h('div','map-body'),zones,racket(c,true)));
    var orientation=side?t(((scopeSide(state.reportKind)==='forehand')===(prefs.hand==='right'))?'handleLeft':'handleRight')+' ':'';
    add(card,h('p','map-hint',orientation+t('zoneColor')));
    if(c.unknown)add(card,h('p','map-hint',t('unknownZones',{n:n(c.unknown)})));
    add(body,kindSelect(r,'impact-kind'),card,centerByType(r));
  }
  function reportDialog(title,content){
    var box=dialog(title,content);box.classList.add('report-dialog');
    var dismiss=button(VIS.symbols.close||'×',closeDialog,'icon-btn dialog-dismiss');dismiss.setAttribute('aria-label',t('close'));
    var heading=box.firstChild,bar=h('div','report-dialog-header');box.replaceChild(bar,heading);add(bar,heading,dismiss);
  }
  function pointsLabel(value){return finite(value)?n(value)+' '+t('scoreUnit'):'—';}
  function reportGuide(r,section){
    return button(t('metricGuide'),function(){
      var content=h('dl','report-guide'),defs=section==='impact'?[['zoneMap','zoneHint'],['share','impactShareGuide']]:section==='serves'?[['servePair','attemptGuide'],['serveBall','speedGuide'],['playPowerScale','powerMark']]:section==='flow'?[['bestSeries','rallyGuide'],['duration','flowHelp'],['segment','segmentHelp']]:section==='piqTab'?[['piqScore','piqHelp'],['readings','readingCoverage']]:section==='spin'||section==='shots'?[['share','shareGuide'],['spin','spinGuide'],[r.device==='PLAY'?'playPowerScale':'racketSpeedLabel',r.device==='PLAY'?'powerMark':'speedGuide'],['spinIntensity','readingCoverage']]:[['share','shareGuide'],[r.device==='PLAY'?'serveBall':'racketSpeedLabel','speedGuide'],['shots','weighted'],['rallies','rallyGuide']];
      defs.forEach(function(pair){add(content,add(h('div'),h('dt','',t(pair[0])),h('dd','',t(pair[1]))));});
      reportDialog(t('readMetrics'),content);
    },'guide-link');
  }
  function spinKey(stroke){
    return SPINS.indexOf(stroke.spin)>=0?stroke.spin:'unclassified';
  }
  function spinLabel(key,vertical){
    var symbol=h('span','spin-symbol '+key,MARKS[key]);
    symbol.setAttribute('aria-hidden','true');
    return add(h('span',vertical?'spin-head':'spin-label'),symbol,h('span','',t(key)));
  }
  function spinLane(key,track){
    var lane=h('div','spin-lane');
    if(key){
      var mark=h('span','spin-lane-mark',MARKS[key]);
      mark.setAttribute('data-spin',key);mark.setAttribute('aria-hidden','true');add(lane,mark);
    }
    return add(lane,track);
  }
  function speedField(field){return field==='speedKmh'||field==='sourceSpeedKmh'||field==='racketSpeedKmh';}
  function formatReadingPair(m,field){
    var fmt=speedField(field)?showSpeed:function(v){return n(v,1);};
    return m.count?fmt(m.mean)+' / '+fmt(m.max):'—';
  }
  function pairReading(list,field){return formatReadingPair(measured(list,field),field);}
  function playSpeedReadings(list){
    var readings=[];
    KINDS.forEach(function(kind){
      var shots=list.filter(function(s){return s.kind===kind;});
      if(!shots.length)return;
      var stat=measured(shots,'sourceSpeedKmh'),singleKind=shots.length===list.length;
      if(kind!=='serve'&&!stat.count&&!singleKind)return;
      var label=kind==='serve'?t('serveBall'):t('recordedSpeed')+(singleKind?'':' · '+t(kind));
      readings.push({kind:kind,label:label,shots:shots,stat:stat});
    });
    return readings;
  }
  function reportReadings(r,items){
    var content=h('div','stack'),target=h('div'),choices=[['all',t('allStrokes')]];
    if(r.device==='POP'){
      add(content,h('h3','',t('storedMotionReadings')),readingTable(items,r.device),h('p','aside',t('readingCoverage')));
      var sequence=popSequenceInfo(r),stored=strokes(r).length;
      if(natural(sequence.total)&&stored<sequence.total)add(content,h('p','aside',t('motionCoverage',{n:n(stored),total:n(sequence.total)})));
      var intensity=measured(items,'intensity');
      if(intensity.count)add(content,denseFacts([[t('intensity'),n(intensity.mean,1)+' / '+n(intensity.max,1)],[t('readingsN'),n(intensity.count)+' / '+n(items.length)]]));
    }else{
      var summary=h('dl','detailed-reading-head');
      var power=measured(items,'powerPct');
      add(summary,add(h('div'),h('dt','',t('playPowerScale')+' · '+t('pairMeaning')),h('dd','',formatReadingPair(power,'powerPct')+(power.count?' %':''))));
      playSpeedReadings(items).forEach(function(speed){
        add(summary,add(h('div'),h('dt','',speed.label),h('dd','',formatReadingPair(speed.stat,'sourceSpeedKmh')+(speed.stat.count?' '+t(speedUnit()):'')),
          h('small','',t('readingsN')+' · '+n(speed.stat.count)+' / '+n(speed.shots.length))));
      });
      add(content,summary,h('p','aside',t('powerMark')));
    }
    REPORT_SPINS.forEach(function(k){
      var group=items.filter(function(s){return spinKey(s)===k;});
      if(!group.length)return;
      choices.push([k,MARKS[k]+' '+t(k)]);
      var row=h('section','spin-reading');
      add(row,add(h('h3'),spinLabel(k)),h('p','aside',n(100*group.length/items.length,1)+'% · '+countNoun(group.length,'shots')+' / '+n(items.length)));
      if(r.device==='POP'){add(content,add(row,readingTable(group,r.device)));return;}
      var p=measured(group,'powerPct');
      if(p.count){
        var power=h('div','reading-track'),mean=h('i','part-'+k),maximum=h('b');
        mean.style.width=p.mean+'%';maximum.style.left=p.max+'%';
        add(row,spinLane(k,add(power,mean,maximum)),h('p','metric-pair',t('powerSingle')+' · '+n(p.mean,1)+'% / '+n(p.max,1)+'%'));
      }
      var spin=measured(group,'spinPct');if(spin.count)add(row,h('p','metric-pair',t('spinScale')+' · '+n(spin.mean,1)+' / '+n(spin.max,1)));
      playSpeedReadings(group).forEach(function(speed){
        if(speed.stat.count)add(row,h('p','metric-pair',speed.label+' · '+formatReadingPair(speed.stat,'sourceSpeedKmh')+' '+t(speedUnit())),
          h('p','aside',t('readingsN')+' · '+n(speed.stat.count)+' / '+n(speed.shots.length)));
      });
      var rpm=measured(group,'rpm');if(rpm.count)add(row,h('p','metric-pair',t('rotation')+' · '+n(rpm.mean,1)+' / '+n(rpm.max,1)+' '+t('rpm')));
      add(content,row);
    });
    if(r.device==='POP'){reportDialog(t('detailedReadings'),content);return;}
    function render(key){
      var group=key==='all'?items:items.filter(function(s){return spinKey(s)===key;});
      clear(target);add(target,readingTable(group,r.device),h('p','aside spaced',t('readingCoverage')));
    }
    var pick=select(choices,'all',render);pick.id='reading-spin';
    add(content,add(h('details','stats-more'),h('summary','',t('measurementTable')),field(t('spin'),pick),target));render('all');reportDialog(t('detailedReadings'),content);
  }
  function shotAnchor(s,r,ordinal,cls,text){
    var href=reportLink(r.id,'flow',ordinal),a=link(text||shotDescription(s,true),href,cls);
    a.setAttribute('aria-label',t('shotNumber',{n:n(ordinal)})+' · '+shotDescription(s));a.title=a.getAttribute('aria-label');
    a.addEventListener('click',function(e){if(location.hash===href){e.preventDefault();shotDialog(r,ordinal);}});return a;
  }
  function laneDiagram(r,slice,bySpin,selectedOrdinal,pick){
    var useTime=r.device==='PLAY'&&slice.every(function(item){return finite(item.s.at);}),axis=useTime?'elapsed':'ordinal',raw=slice.map(function(a){return useTime?a.s.at:a.ordinal;});
    var min=Math.min.apply(null,raw),max=Math.max.apply(null,raw),format=useTime?clockLabel:n;
    var chart=h('div',bySpin?'timeline-lanes by-spin':'timeline-lanes'),head=h('div','timeline-lane');
    var scale=add(h('div','lane-axis'),h('span','',format(min)),h('span','',format(max)));
    add(chart,add(head,h('span','lane-name',t(axis)),bySpin?spinLane(null,scale):scale));
    var kinds=bySpin?REPORT_SPINS:KINDS.concat(['unclassified']);
    kinds.forEach(function(k){
      var points=slice.filter(function(item){return (bySpin?spinKey(item.s):item.s.kind||'unclassified')===k;});
      if(!points.length)return;
      var row=h('div','timeline-lane'),rail=h('div','timeline-rail'),ends=[];
      if(bySpin)row.setAttribute('data-spin',k);
      function x(item){var at=useTime?item.s.at:item.ordinal;return max>min?Math.max(0,Math.min(1,(at-min)/(max-min))):.5;}
      points.sort(function(a,b){return x(a)-x(b)||a.ordinal-b.ordinal;});
      points.forEach(function(item){
        var at=x(item),level=0;while(level<ends.length&&at-ends[level]<.11)level++;ends[level]=at;
        var style=spinKey(item.s),dot=h('button','timeline-pin part-'+style,MARKS[style]);dot.type='button';
        dot.setAttribute('aria-label',t('shotNumber',{n:n(item.ordinal)})+' · '+shotDescription(item.s));dot.setAttribute('aria-pressed',String(selectedOrdinal===item.ordinal));dot.title=dot.getAttribute('aria-label');
        dot.onclick=function(){if(pick)pick(item.ordinal);else shotDialog(r,item.ordinal);};
        dot.style.left=100*at+'%';dot.style.top=(5+24*level)+'px';add(rail,dot);
      });
      rail.style.minHeight=(12+24*ends.length)+'px';add(chart,add(row,h('span','lane-name',t(k)),bySpin?spinLane(k,rail):rail));
    });return chart;
  }
  function spinReport(r,body){
    var list=chosenStrokes(r),box=h('section','panel comparison-card');add(body,box);
    add(box,kindSelect(r,'spin-kind'),h('h2','',t('spinAndSpeed')));
    if(!strokes(r).length){add(box,noDetails(r));return;}
    var types=REPORT_SPINS.filter(function(k){return SPIN_STYLES.indexOf(k)>=0||list.some(function(s){return spinKey(s)===k;});});
    var columns=types.map(function(k){return list.filter(function(s){return spinKey(s)===k;});});
    var hdr=[t('reading')].concat(types.map(function(k){return spinLabel(k,true);})),rows=[];
    rows.push([t('shots')].concat(columns.map(function(group){return n(group.length);})));
    rows.push([t('share')].concat(columns.map(function(group,i){
      var k=types[i],pct=list.length?100*group.length/list.length:null,bar=h('i','part-'+k);
      bar.style.width=(pct||0)+'%';
      return add(h('div','spin-share'),h('span','',finite(pct)?n(pct,1)+'%':'—'),spinLane(k,add(h('div','share-track'),bar)));
    })));
    var readings=[['powerPct',t('playPowerScale')],['spinPct',t('spinScale')]];
    playSpeedReadings(list).forEach(function(speed){
      readings.push(['sourceSpeedKmh',speed.label+' · '+t(speedUnit()),speed.kind]);
    });
    if(measured(list,'rpm').count)readings.push(['rpm',t('rotation')+' · '+t('rpm')]);
    readings.forEach(function(pair){rows.push([pair[1]].concat(columns.map(function(group){
      var eligible=pair[2]?group.filter(function(s){return s.kind===pair[2];}):group;
      return pairReading(eligible,pair[0]);
    })));});
    add(box,table(hdr,rows));
    add(box,h('p','aside',t(list.length?'pairMeaning':'noSpinForGroup')),add(h('div','report-links'),
      list.length&&button(t('detailedReadings'),function(){reportReadings(r,list);},'guide-link'),button(t('strokeLanes'),function(){openLanes(r,list,'spin');},'guide-link')));
  }
  function adjacent(a,b) { return natural(a.rowIndex) && natural(b.rowIndex) && b.rowIndex===a.rowIndex+1; }
  function visitPlayEvents(r,visit){
    var markers=Array.isArray(r.markers)?r.markers:[],unknown=Array.isArray(r.unknownEvents)?r.unknownEvents:[];
    var flags=new Set(markers),latest=-1;
    var events=strokes(r).concat(markers,unknown).filter(function(e){return isRecord(e)&&natural(e.rowIndex);});
    events.sort(function(a,b){return a.rowIndex-b.rowIndex;});
    events.forEach(function(e,i){
      var prev=events[i-1],next=events[i+1];
      var unique=!(prev&&prev.rowIndex===e.rowIndex)&&!(next&&next.rowIndex===e.rowIndex);
      var at=unique&&validPlayTime(e,r.seconds,latest)?e.at:null;
      if(at!==null)latest=at;
      visit(e,at,e.kindCode===10||(e.kindCode==null&&flags.has(e)));
    });
  }
  function serveAttempts(r){
    var attempts=new Map(),prev=null,previousTime=null,previousFlag=false;
    visitPlayEvents(r,function(e,at,flag){
      if(e.kind==='serve'){
        var classification='unclassified';
        if(at!==null&&!prev&&e.rowIndex===0)classification='firstEstimate';
        if(at!==null&&prev&&adjacent(prev,e)&&previousTime!==null){
          var gap=at-previousTime;
          if(gap>10||previousFlag)classification='firstEstimate';
          else if(prev.kind==='serve'&&gap>=4){
            var prior=attempts.get(prev);
            if(prior==='firstEstimate')classification='secondEstimate';
            if(prior==='secondEstimate')classification='firstEstimate';
          }else if(KINDS.indexOf(prev.kind)>=0)classification='firstEstimate';
        }
        attempts.set(e,classification);
      }
      prev=e;previousTime=at;previousFlag=flag;
    });
    return attempts;
  }
  function estimates(list,seconds){
    var trusted=playTimes(list,seconds),runs=[],run=null,ordered=0;
    list.forEach(function(s,i){
      var prev=i?list[i-1]:null,gap=prev&&adjacent(prev,s)&&trusted.has(s)&&trusted.has(prev)?s.at-prev.at:null;
      if(finite(gap)&&gap>0)ordered++;
      if(s.kind!=='serve'&&KINDS.indexOf(s.kind)>=0&&finite(gap)&&gap>=0&&gap<=5){
        if(!run){run={first:i-1,last:i,seconds:gap,count:2};runs.push(run);}
        else{run.last=i;run.count++;run.seconds+=gap;}
      }else run=null;
    });
    var timed=trusted.size,longest=timed?1:0,totalTime=0;
    runs.forEach(function(r){longest=Math.max(longest,r.count);totalTime+=r.seconds;});
    return {runs:runs,known:timed>0,ordered:ordered,timed:timed,longest:longest,seconds:totalTime};
  }
  function serveReport(r,body){
    var list=strokes(r),serves=list.filter(function(s){return s.kind==='serve';}),box=panel(t('servePair'),'comparison-card');add(body,box);
    if(!list.length){add(box,noDetails(r));return;}
    if(!serves.length){add(box,h('p','soft',t('noServes')));return;}
    var attempts=r.device==='PLAY'?serveAttempts(r):new Map(),groups=['firstEstimate','secondEstimate'].map(function(key){
      return serves.filter(function(s){return attempts.get(s)===key;});
    });
    var classified=groups[0].length+groups[1].length,headers=[t('reading')],rows=[];
    if(classified)headers.push(t('firstServe'),t('secondServe'));else{groups=[serves];headers.push(t('serveTotal'));}
    rows.push([t('totalShots')].concat(groups.map(function(g){return n(g.length);})));
    REPORT_SPINS.forEach(function(k){
      var line=groups.map(function(g){return g.filter(function(s){return spinKey(s)===k;}).length;});
      if(SPIN_STYLES.indexOf(k)>=0||line.some(function(v){return v>0;}))rows.push([spinLabel(k)].concat(line.map(function(v){return n(v);})));
    });
    [['powerPct',t('playPowerScale')],['speedKmh',t('serveBall')+' · '+t(speedUnit())]].forEach(function(pair){
      rows.push([pair[1]].concat(groups.map(function(g){return pairReading(g,pair[0]);})));
    });
    rows.push([t('spin')].concat(groups.map(function(g){return g.length?button(t('inspect'),function(){reportReadings(r,g);},'guide-link'):'—';})));
    add(box,table(headers,rows),h('p','aside',t('pairMeaning')),h('p','aside',t(classified?'serveShortGuide':'serveHelp')));
    if(classified&&classified<serves.length)add(box,h('p','aside',t('unclassified')+' · '+n(serves.length-classified)+' / '+n(serves.length)));
  }
  function shotDescription(s,showMark) {
    var style=spinKey(s),values=[t(KINDS.indexOf(s.kind)>=0?s.kind:'unclassified'),(showMark?MARKS[style]+' ':'')+t(style)];
    if(ZONES.indexOf(s.zone)>=0) values.push(zoneLabel(s.zone,s.side||s.kind));return values.join(' · ');
  }
  function shotDialog(r,ordinal) {
    var s=strokes(r)[ordinal-1];if(!s)return;
    var labels=[[t('strokeFilter'),t(KINDS.indexOf(s.kind)>=0?s.kind:'unclassified')]];
    labels.push([t('spin'),spinLabel(spinKey(s))]);
    if(s.zone)labels.push([t('zones'),zoneLabel(s.zone,s.side||s.kind)]);
    if(finite(s.at))labels.push([t('elapsed'),clockLabel(s.at)]);
    if(finite(s.powerPct))labels.push([t('powerSingle'),n(s.powerPct,1)+'%']);
    if(finite(s.spinPct))labels.push([t('spinIntensity'),n(s.spinPct,1)+' / 100']);
    var rpm=finite(s.rpm)?s.rpm:s.spinRpm;if(finite(rpm)&&rpm>0)labels.push([t('rpm'),n(rpm,1)]);
    var speed=readingValue(s,r.device==='POP'?'racketSpeedKmh':'sourceSpeedKmh');
    if(r.device==='PLAY'||finite(speed))labels.push([t(r.device==='POP'?'racketSpeedLabel':s.kind==='serve'?'serveBall':'recordedSpeed'),
      finite(speed)?showSpeed(speed)+' '+t(speedUnit()):'—']);
    ['effect','smoothness','intensity','movementScore'].forEach(function(k){var value=readingValue(s,k);if(value!==null)labels.push([t(k==='effect'?'signedEffect':k),n(value,1)+(k==='movementScore'?' / 100':'')]);});
    var close=button(t('close'),closeDialog,'btn primary');close.setAttribute('data-initial','');
    dialog(t('shotNumber',{n:n(ordinal)}),add(h('div','stack'),table([t('reading'),t('value')],labels),close));
  }
  function pageButtons(page,pages,setPage) {
    var prev=button(t('previous'),function(){setPage(page-1);},'btn subtle'), next=button(t('next'),function(){setPage(page+1);},'btn subtle');
    prev.disabled=page<=0;next.disabled=page>=pages-1;return add(h('div','button-row'),prev,h('span','aside',n(page+1)+' / '+n(pages)),next);
  }
  function segments(r) {
    if(!Array.isArray(r.markers)||!r.markers.length)return null;
    var groups=[],start=0,shots=[];
    visitPlayEvents(r,function(event,at,flag){
      if(flag){groups.push({start:start,end:at,shots:shots});start=at;shots=[];}
      else if(KINDS.indexOf(event.kind)>=0)shots.push(event);
    });
    if(!groups.length)return null;
    groups.push({start:start,end:nonnegative(r.seconds),shots:shots});
    var rows=groups.map(function(group){
      var hits=impactCounts(group.shots),power=measured(group.shots,'powerPct');
      var interval=group.start===null&&group.end===null?'—':clockLabel(group.start)+' – '+clockLabel(group.end);
      return [interval,n(hits.total),power.count?n(power.mean,1)+'%':'—',hits.total?n(100*hits.values.center/hits.total,1)+'%':'—'];
    });
    return add(panel(t('tagSegments')),h('p','aside',t('segmentHelp')),table([t('segment'),t('shots'),t('power'),t('centralShare')],rows));
  }
  function denseFacts(items){
    var facts=h('dl','dense-facts');
    items.forEach(function(pair){add(facts,add(h('div','dense-fact'),h('dt','',pair[0]),h('dd','',pair[1])));});return facts;
  }
  function openLanes(r,subset,mode){
    var interval=mode==='interval',bySpin=mode==='spin';
    var list=strokes(r),chosen=new Set(subset),width=finite(r.seconds)&&r.seconds>0?60*Math.max(1,Math.ceil(r.seconds/960)):0;
    var first=(state.binIndex||0)*width,last=Math.min(r.seconds,first+width),useInterval=!!(interval&&width&&finite(last));
    var all=list.map(function(s,i){return {s:s,ordinal:i+1};}).filter(function(item){return chosen.has(item.s);});
    var trusted=r.device==='PLAY'?playTimes(list,r.seconds):null;
    var limited=all.filter(function(item){return (!trusted||trusted.has(item.s))&&finite(item.s.at)&&item.s.at>=first&&(item.s.at<last||last===r.seconds&&item.s.at===last);});
    var entries=useInterval?limited:all,selected=0,content=h('div','report-lanes'),period=h('p','lane-period'),legend=h('p','lane-legend');
    var chart=h('div'),selection=h('button','lane-selected'),prev=button(VIS.symbols.previous||'‹',function(){change(selected-1);},'icon-btn'),next=button(VIS.symbols.next||'›',function(){change(selected+1);},'icon-btn');
    prev.setAttribute('aria-label',t('previous'));next.setAttribute('aria-label',t('next'));selection.type='button';
    selection.onclick=function(){if(entries.length)shotDialog(r,entries[selected].ordinal);};
    var slider=input('range',0);slider.min='0';slider.step='1';slider.className='lane-slider';slider.setAttribute('aria-label',t('laneRange'));slider.oninput=function(){change(Number(slider.value));};
    var bar=add(h('div','bin-controls lane-controls'),prev,selection,next),seq=h('ol','sequence'),details=add(h('details','stats-more'),h('summary','',t('shotList')),seq);
    function change(position){
      if(!entries.length)return;selected=Math.max(0,Math.min(position,entries.length-1));render();
    }
    function render(){
      var restorePin=chart.contains(document.activeElement);
      clear(chart);clear(seq);clear(legend);period.hidden=!useInterval;
      if(useInterval)period.textContent=clockLabel(first)+'–'+clockLabel(last)+' · '+t('shots')+' · '+n(entries.length);
      REPORT_SPINS.forEach(function(k){
        if(entries.some(function(item){return spinKey(item.s)===k;}))add(legend,spinLabel(k));
      });
      var pageSize=r.device==='POP'?12:useInterval?Math.max(1,Math.min(96,entries.length)):24;
      var begin=Math.floor(selected/pageSize)*pageSize,slice=entries.slice(begin,begin+pageSize);
      bar.hidden=slider.hidden=details.hidden=!slice.length;
      if(!slice.length){add(chart,h('p','aside',t('noPeriod')));return;}
      var focus=entries[selected];
      add(chart,laneDiagram(r,slice,bySpin,focus.ordinal,function(ordinal){var i=entries.findIndex(function(it){return it.ordinal===ordinal;});if(i>=0)change(i);}));
      if(restorePin)chart.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      prev.disabled=selected===0;next.disabled=selected===entries.length-1;slider.max=String(entries.length-1);slider.value=String(selected);
      var prefix=t('shotNumber',{n:n(focus.ordinal)})+' · '+t(focus.s.kind||'unclassified')+' · ',style=spinKey(focus.s);
      clear(selection);add(selection,h('span','',prefix),spinLabel(style));
      slider.setAttribute('aria-valuetext',prefix+t(style));
      slice.forEach(function(item){add(seq,add(h('li'),h('span','index','#'+n(item.ordinal)),shotAnchor(item.s,r,item.ordinal,'shot-link'),h('span','aside',clockLabel(item.s.at))));});
    }
    add(content,period,legend,chart,bar,slider,details);
    if(interval&&width){var pick=select([['interval',clockLabel(first)+'–'+clockLabel(last)],['all',t('allStrokes')]],'interval',function(v){useInterval=v==='interval';entries=useInterval?limited:all;selected=0;render();});
      add(content,add(h('details','stats-more'),h('summary','',t('windowPeriod')),field(t('windowPeriod'),pick)));}
    render();reportDialog(t('strokeLanes'),content);
  }
  function reviewFact(title,value,description){
    return add(h('section','review-fact'),h('h3','',title),h('strong','',value),description&&h('p','',description));
  }
  function reviewPlay(r,s,act,pace){
    var out=h('div','review-cards'),list=strokes(r),best=s.runs.reduce(function(longest,run){return !longest||run.count>longest.count?run:longest;},null);
    var limits=best?clockLabel(list[best.first].at)+'–'+clockLabel(list[best.last].at):'',fraction=s.known&&finite(r.seconds)&&r.seconds>0?n(100*s.seconds/r.seconds,1)+'%':'—';
    var rate=finite(pace)?n(pace,1)+' '+t('rateUnit'):'—';
    add(out,reviewFact(t('longestRallyShort'),s.known?countNoun(s.longest,'shots'):'—',t('rallyWindows')+(limits?' · '+limits:'')),
      reviewFact(t('seriesTotal'),s.known?clockLabel(s.seconds)+' · '+fraction:'—',t('seriesExplanation')),
      reviewFact(t('averagePace'),rate,t('paceExplanation',{shots:countNoun(sessionShots(r),'shots'),duration:clockLabel(r.seconds)})),
      reviewFact(t('activityPoints'),pointsLabel(act.points),t('activityCoverage',{n:n(act.readings),total:n(act.count)})));
    if(typeof activityBaseline==='function'){
      var baseline=activityBaseline(r,isExample(r.id)?[]:state.rows);add(out,reviewFact(t('activityMedian'),pointsLabel(baseline.median),t('readingsN')+' · '+n(baseline.count)),reviewFact(t('activityChange'),pointsLabel(baseline.change)));
    }
    add(out,h('p','aside',t('timedCoverage',{n:n(s.timed),total:n(list.length)})),segments(r),records(isExample(r.id)?[r]:state.rows.filter(function(item){return item.device===r.device&&inWorkoutHistory(item);})));
    reportDialog(t('sessionReview'),out);
  }
  function reviewPop(r){
    var p=isRecord(r.pop)?r.pop:{},out=h('div','review-cards'),max=popPeak(r);
    add(out,reviewFact(t('popActivityScore'),pointsLabel(p.activity_level),t('popScoreExplanation')),
      reviewFact(t('effectiveTime'),finite(p.effective_playing_time)?clockLabel(p.effective_playing_time/1000):'—',t('effectiveExplanation')),
      reviewFact(t('longestRallyShort'),natural(p.best_rally)?countNoun(p.best_rally,'shots'):'—',t('popRallyExplanation')),
      reviewFact(t('racketMax'),finite(max)?showSpeed(max)+' '+t(speedUnit()):'—',t('popSpeedExplanation')));
    var more=h('details','stats-more'),grid=h('div','stack');popOverview(r,grid);add(out,add(more,h('summary','',t('archivedActivity')),grid),records(isExample(r.id)?[r]:state.rows.filter(function(item){return item.device===r.device&&inWorkoutHistory(item);})));
    reportDialog(t('sessionReview'),out);
  }
  function flowReport(r,body){
    var list=strokes(r);
    if(!list.length&&r.device==='PLAY'){add(body,add(panel(t('flowTitle')),noDetails(r)),segments(r));return;}
    if(r.device==='PLAY'){
      var est=estimates(list,r.seconds),act=activity(r),amount=sessionShots(r),pace=natural(amount)&&finite(r.seconds)&&r.seconds>0?60*amount/r.seconds:null;
      var rhythm=panel(t('sessionRhythm'),'rhythm-card');
      add(body,add(rhythm,denseFacts([[t('shots'),n(sessionShots(r))],[t('fullRecording'),clockLabel(r.seconds)],
        [t('bestSeries'),est.known?countNoun(est.longest,'shots'):'—'],[t('rallyTime'),est.known?clockLabel(est.seconds):'—'],
        [t('tempo'),n(pace,1)],[t('activityPoints'),pointsLabel(act.points)]])),timeHistogram(r));
      var review=button(t('sessionReview'),function(){reviewPlay(r,est,act,pace);},'guide-link');
      add(body,add(h('div','report-links'),button(t('strokeLanes'),function(){openLanes(r,list,'interval');},'guide-link'),review));
    }else{
      var pop=isRecord(r.pop)?r.pop:{},max=popPeak(r);
      var vals=[[t('totalShots'),n(sessionShots(r))],[t('recordDuration'),clockLabel(r.seconds)],[t('popActivityScore'),pointsLabel(pop.activity_level)],
        [t('recordedRate'),n(pop.rate,1)],[t('effectiveTime'),finite(pop.effective_playing_time)?clockLabel(pop.effective_playing_time/1000):'—'],
        [t('longestRally'),finite(pop.best_rally)?countNoun(pop.best_rally,'shots'):'—'],[t('racketMax'),finite(max)?showSpeed(max)+' '+t(speedUnit()):'—'],
        [t('archivedPower'),n(pop.avg_power,1)],[t('maxPower'),n(pop.max_power,1)]];
      var box=panel(t('flow'),'rhythm-card'),links=h('div','report-links');add(box,denseFacts(vals));
      if(list.length)add(links,button(t('strokeLanes'),function(){openLanes(r,list);},'guide-link'));
      add(links,button(t('sessionReview'),function(){reviewPop(r);},'guide-link'));
      add(body,add(box,links));
    }
  }
  function parsedValue(v) {
    if(typeof v!=='string') return v;
    try{return JSON.parse(v);}catch(_){return null;}
  }
  function numeric(v) { return finite(v) ? v : null; }
  function popOverview(r,grid) {
    var pop=isRecord(r.pop)?r.pop:{}, score=archivedPiq(r),scoreBox=panel(t('piqScore'));
    var comps=parsedValue(pop.swing_entity_avg_json), values=[];
    if(finite(score))values.push(metric('PIQScore',n(score),'/ '+n(10000),t('archiveScale'),true));
    if(isRecord(comps)) [['speedScore','piqSpeed'],['effectScore','piqSpin'],['styleScore','piqStyle']].forEach(function(pair){
      if(piqValue(comps[pair[0]],3333)!==null)values.push(metric(t(pair[1]),n(comps[pair[0]],1)));
    });
    if(values.length){var dl=h('dl','metrics');values.forEach(function(v){add(dl,v);});add(grid,add(scoreBox,dl));}
    var measures=[];
    [['best_rally','longestRally'],['effective_playing_time','effectiveTime'],['activity_level','activityLevel'],['rate','recordedRate'],['avg_power','archivedPower'],['max_power','maxPower'],['max_racket_speed','racketMax'],['max_piq_score','piqMaximum'],['forehand_avg_score','forehandScore'],['backhand_avg_score','backhandScore'],['serve_avg_score','serveScore']].forEach(function(pair) {
      var v=pair[0]==='max_racket_speed'?popPeak(r):pair[0]==='max_piq_score'?piqValue(pop.max_piq_score,10000):pop[pair[0]];if(!finite(v))return;
      var text=pair[0]==='effective_playing_time'?duration(v/1000):pair[0]==='max_racket_speed'?showSpeed(v)+' '+t(speedUnit()):n(v,1);
      measures.push([t(pair[1]),text]);
    });
    if(measures.length)add(grid,add(panel(t('archivedActivity')),table([t('reading'),t('value')],measures)));
    var recorded=KINDS.map(function(k){var count=popKindCount(pop,k);return count===null?null:[t(k),n(count)];}).filter(Boolean);
    if(recorded.length)add(grid,add(panel(t('archivedShots')),table([t('strokeFilter'),t('shots')],recorded)));
    var distributions=parsedValue(pop.rally_distribution_json);
    if(Array.isArray(distributions)){
      var rallies=distributions.filter(function(d){return isRecord(d)&&finite(d.from)&&finite(d.to)&&natural(d.count);}).map(function(d){return [n(d.from)+' – '+n(d.to),n(d.count)];});
      if(rallies.length)add(grid,add(panel(t('archivedRallies')),table([t('shots'),t('rallies')],rallies)));
    }
    var spins=parsedValue(pop.activity_statistics_spin_json);
    if(Array.isArray(spins)){
      var rows=spins.filter(function(d){return isRecord(d)&&natural(d.count)&&(d.count||popArchiveSpin(d.spinType)!=='unclassified');}).map(function(d){
        var k=String(d.motionType||'').toLowerCase();
        return [t(KINDS.indexOf(k)>=0?k:'unclassified'),spinLabel(popArchiveSpin(d.spinType)),n(d.count)];
      });
      if(rows.length)add(grid,add(panel(t('spins')),table([t('strokeFilter'),t('spin'),t('shots')],rows)));
    }
    var speeds=[];
    KINDS.forEach(function(k){
      var mean=popSpeedStat(r,k,'avg'),max=popSpeedStat(r,k,'max');
      if(finite(mean)||finite(max))speeds.push([t(k),showSpeed(mean),showSpeed(max)]);
    });
    if(speeds.length)add(grid,add(panel(t('racketSpeedLabel')+' · '+t(speedUnit())),table([t('strokeFilter'),t('mean'),t('maximum')],speeds)));
  }
  function detailsReport(r,body){
    var box=panel(t('sessionData'),'session-details'),val=function(key){return typeof r[key]==='string'&&own(words,r[key])?t(r[key]):t('unspecified');};
    var items=[[t('sessionType'),r.mode?t(r.mode):t('unspecified')],[t('recordDuration'),clockLabel(r.seconds)],[t('totalShots'),n(sessionShots(r))]];
    if(r.mode==='match'||r.matchFormat)items.push([t('matchFormat'),val('matchFormat')]);
    items.push([t('surface'),val('surface')],[t('venue'),val('venue')],[t('feeling'),val('feeling')]);add(body,add(box,denseFacts(items)));
    if(r.sets&&r.sets.length)add(box,showScores(r));
    if(r.notes)add(box,add(h('div','spaced'),h('h3','',t('notes')),h('p','note',r.notes)));
    if(!isExample(r.id))add(box,button(t('edit'),function(){editSession(r);},'guide-link'));
    var more=h('details','stats-more');add(more,h('summary','',t('sourceRecords')));
    var values=[[t('device'),modelName(r)],[t('localStart'),dateText(validDate(r.started),true)+(dateClock(r)?' · '+dateClock(r):'')],[t('recorded'),n(strokes(r).length)]];
    if(r.localStamp && typeof r.localStamp==='string')values.push([t('sourceLocalStamp'),r.localStamp]);
    [['rowCount','wireRows'],['markerCount','markers'],['unknownCount','unknownRows']].forEach(function(pair){if(natural(r[pair[0]]))values.push([t(pair[1]),n(r[pair[0]])]);});
    if(r.checksumVerified===false)add(more,h('p','aside',t(r.sourceChecksumVerified===true?'archiveChecksum':'checksumMissing')));
    add(more,table([t('reading'),t('value')],values));
    if(r.device==='POP'){var grid=h('div','stack');popOverview(r,grid);add(more,grid);}
    if(!isExample(r.id))add(body,add(h('div','modal-action-row'),button(t('deleteSession'),function(){
      ask(t('deleteTitle'),t('deleteBody',{n:n(1)}),t('delete'),async function(){await removeRows(new Set([r.id]));await changed();location.hash='#sessions';},true);
    },'guide-link danger-link')));
    add(body,more);
  }
  function reportPage(view,r,loc) {
    if(!r){add(view,empty(t('missing'),t('missingBody'),link(t('back'),'#sessions','btn primary','back')));return;}
    if(state.reportId!==r.id){state.reportId=r.id;state.reportKind='all';state.flowPage=0;state.binPage=0;}
    var tabs=r.device==='POP'?['overview','shots','piqTab','flow','details']:TABS;
    state.reportTab=tabs.indexOf(loc.tab)>=0?loc.tab:'overview';
    if(loc.example)state.reportKind=r.device==='POP'&&own(playSides,loc.kind)?'all':loc.kind;
    if(loc.example)add(view,add(h('div','example-banner'),h('strong','',t('synthetic')),link(t('switchExample'),exampleLink(loc.exampleKey==='play'?'pop':'play','overview'), 'text-link')));
    if(loc.shot && loc.shot<=strokes(r).length)state.flowPage=Math.floor((loc.shot-1)/12);
    var back=link(VIS.symbols.back||'←','#sessions','back-round');back.setAttribute('aria-label',t('back'));
    var heading=h('h1','',t('oneSession'));heading.tabIndex=-1;
    var titlebar=add(h('div','report-titlebar'),back,heading,reportGuide(r,state.reportTab),!loc.example&&favoritesButton(r));
    var date=validDate(r.started),stamp=date?new Intl.DateTimeFormat(prefs.language,{dateStyle:'short',timeStyle:'short'}).format(date):t('unknownDate');
    var meta=add(h('div','row-meta'),h('span','',stamp),model(r));add(view,add(h('div','report-head'),titlebar,meta));
    var strip=h('div','report-tabs');strip.setAttribute('role','tablist');strip.setAttribute('aria-label',t('reportTabs'));
    tabs.forEach(function(key,index){
      var a=link(t(key),reportLink(r.id,key),'tab');a.id='tab-'+key;a.setAttribute('role','tab');
      a.setAttribute('aria-selected',String(key===state.reportTab));a.setAttribute('aria-controls','report-panel');a.tabIndex=key===state.reportTab?0:-1;
      a.onkeydown=function(e){
        var next=e.key==='ArrowRight'?(index+1)%tabs.length:e.key==='ArrowLeft'?(index+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:-1;
        if(next>=0){e.preventDefault();strip.children[next].focus();replaceRoute(reportLink(r.id,tabs[next]));}
      };add(strip,a);
    });add(view,strip);
    var body=h('div','stack');body.id='report-panel';body.setAttribute('data-report',state.reportTab);body.setAttribute('data-sensor',r.device);body.setAttribute('role','tabpanel');body.setAttribute('aria-labelledby','tab-'+state.reportTab);add(view,body);
    if(state.reportTab==='overview'&&state.syncReceipt&&state.syncReceipt.id===r.id){
      var receipt=state.syncReceipt,summary=h('aside','import-receipt');
      add(summary,h('strong','',syncText(receipt.changed?'workoutSaved':'workoutKnown')));
      var facts=h('details'),adapter=window.TennisTraceTransport;
      add(facts,h('summary','',syncText('transferDetails')));
      if(adapter&&typeof adapter.appendReportFacts==='function'&&adapter.appendReportFacts(facts,r.device,prefs.language,receipt.counts,receipt.clock))add(summary,facts);
      add(body,summary);
    }
    ({overview:overview,impact:impactReport,spin:spinReport,serves:serveReport,flow:flowReport,details:detailsReport,shots:popShotsReport,piqTab:piqReport}[state.reportTab]||overview)(r,body);
    var touch=null;
    body.addEventListener('touchstart',function(e){
      touch=null;
      if(e.touches.length!==1||e.target.closest('button,a,input,select,textarea,label,summary,[contenteditable=true],.lanes,.table-wrap'))return;
      var first=e.touches[0],edge=Math.min(24,window.innerWidth*.07);
      if(first.clientX<edge||first.clientX>window.innerWidth-edge)return;
      touch={id:first.identifier,x:first.clientX,y:first.clientY};
    },{passive:true});
    body.addEventListener('touchmove',function(e){
      if(!touch)return;
      var finger=e.touches[0];
      if(e.touches.length!==1||finger.identifier!==touch.id){touch=null;return;}
      var down=Math.abs(finger.clientY-touch.y),across=Math.abs(finger.clientX-touch.x);
      if(down>16&&down>across)touch=null;
    },{passive:true});
    body.addEventListener('touchcancel',function(){touch=null;},{passive:true});
    body.addEventListener('touchend',function(e){
      var origin=touch;touch=null;
      var finger=e.changedTouches[0];
      if(!origin||!finger||e.touches.length||finger.identifier!==origin.id)return;
      var dx=finger.clientX-origin.x,dy=finger.clientY-origin.y;
      var distance=Math.max(42,Math.min(64,body.clientWidth*.15));
      if(Math.abs(dx)<distance||Math.abs(dx)<1.6*Math.abs(dy))return;
      var next=tabs.indexOf(state.reportTab)+(dx<0?1:-1);
      if(next>=0&&next<tabs.length){if(e.cancelable)e.preventDefault();replaceRoute(reportLink(r.id,tabs[next]));}
    },{passive:false});
    if(loc.shot && loc.shot<=strokes(r).length && state.openShotHash!==location.hash && !dialogActive) {
      state.openShotHash=location.hash;shotDialog(r,loc.shot);
    }
  }
  function scoreStepper(el){
    var wrap=h('div','score-stepper'),limit=Number(el.max);
    function current(){var v=Number(el.value);return natural(v)?Math.min(v,limit):0;}
    function redraw(){var v=current();down.disabled=v<=0;up.disabled=v>=limit;down.firstChild.textContent=v>0?n(v-1):'−';up.firstChild.textContent=v<limit?n(v+1):'+';}
    function step(delta){el.value=String(Math.max(0,Math.min(limit,current()+delta)));redraw();}
    var down=button('−',function(){step(-1);},'score-step'),up=button('+',function(){step(1);},'score-step');
    down.setAttribute('aria-label',t('decrease'));up.setAttribute('aria-label',t('increase'));el.addEventListener('input',redraw);
    var start=null;el.addEventListener('touchstart',function(e){if(e.touches.length===1)start=e.touches[0].clientY;},{passive:true});
    el.addEventListener('touchend',function(e){if(start===null||!e.changedTouches.length)return;var delta=e.changedTouches[0].clientY-start;start=null;if(Math.abs(delta)>22){e.preventDefault();step(delta<0?1:-1);}},{passive:false});
    redraw();return add(wrap,down,el,up);
  }
  function scoreField(name,el) {
    var box=h('div','field');el.setAttribute('aria-label',name);return add(box,h('span','',name),scoreStepper(el));
  }
  function editSession(r) {
    var form=h('form','editor');form.noValidate=true;
    var mode=select([['',t('unspecified')],['training',t('training')],['match',t('match')]],r.mode||''),
      local=input('datetime-local',datetimeInput(validDate(r.started))),notes=h('textarea');local.step='1';notes.value=r.notes||'';notes.placeholder=t('notesHint');
    var initialLocal=local.value, kindOptions={matchFormat:['singles','doubles'],surface:['hard','clay','grass','carpet','otherSurface'],venue:['indoor','outdoor'],feeling:['great','good','neutral','tired','difficult']};
    var choiceInputs={}, choices=h('div','fields'),formatField;
    Object.keys(kindOptions).forEach(function(k){
      var opts=[['',t('unspecified')]].concat(kindOptions[k].map(function(v){return [v,t(v)];}));
      if(typeof r[k]==='string' && r[k] && !opts.some(function(p){return p[0]===r[k];}))opts.push([r[k],r[k]]);
      choiceInputs[k]=select(opts,r[k]||'');var el=field(t(k),choiceInputs[k]);if(k==='matchFormat')formatField=el;else add(choices,el);
    });
    var scores=h('div','stack'), setList=h('div','stack'), setEntries=[];
    function setEntry(original) {
      var s=original || {},box=h('fieldset','set-editor'),legend=h('legend'),us=input('number',s.us==null?'':s.us),them=input('number',s.them==null?'':s.them);
      var tie1=input('number',s.tiebreakUs==null?'':s.tiebreakUs),tie2=input('number',s.tiebreakThem==null?'':s.tiebreakThem);
      [us,them,tie1,tie2].forEach(function(v){v.min='0';v.step='1';v.inputMode='numeric';});
      us.max=String(Math.max(99,natural(s.us)?s.us:0));them.max=String(Math.max(99,natural(s.them)?s.them:0));
      var players=h('details'), names={},role=select([['',t('unspecified')],['server',t('server')],['receiver',t('receiver')]],typeof s.role==='string'?s.role:'');
      add(players,h('summary','',t('players')));var fields=h('div','fields');
      ['partner','opponent','opponent2'].forEach(function(k){names[k]=input('text',s[k]||'');add(fields,field(t(k),names[k]));});
      var sideFormat=select([['',t('unspecified')],['singles',t('singles')],['doubles',t('doubles')]],s.matchFormat||'');
      add(fields,field(t('role'),role),field(t('matchFormat'),sideFormat));add(players,fields);
      var playerButtons=h('div','button-row spaced');
      if(setEntries.length)add(playerButtons,button(t('copyPlayers'),function(){
        var pos=setEntries.indexOf(entry);if(pos<=0)return;var prior=setEntries[pos-1];
        Object.keys(names).forEach(function(k){names[k].value=prior.names[k].value;});role.value=prior.role.value;sideFormat.value=prior.format.value;
      },'btn subtle'));
      add(playerButtons,button(t('swapPartners'),function(){var old=names.partner.value;names.partner.value=names.opponent2.value;names.opponent2.value=old;},'btn subtle'));add(players,playerButtons);
      var entry={original:s,box:box,legend:legend,us:us,them:them,tie1:tie1,tie2:tie2,names:names,role:role,format:sideFormat};setEntries.push(entry);
      var remove=button(t('removeSet'),function(){setEntries.splice(setEntries.indexOf(entry),1);box.remove();renumber();},'btn subtle','delete');
      var tie=h('details');tie.open=s.tiebreakUs!=null||s.tiebreakThem!=null;
      add(tie,h('summary','',t('tiebreak')),add(h('div','scores'),field(t('tbUs'),tie1),field(t('tbThem'),tie2)));
      add(box,legend,add(h('div','scores'),scoreField(t('us'),us),scoreField(t('them'),them)),tie,players,remove);add(setList,box);renumber();
    }
    function renumber(){setEntries.forEach(function(s,i){s.legend.textContent=t('set',{n:n(i+1)});});}
    (r.sets||[]).forEach(setEntry);
    add(scores,formatField,h('p','aside',t('swipeScore')),setList,button(t('addSet'),function(){setEntry(null);setEntries[setEntries.length-1].us.focus();},'btn subtle','plus'));
    scores.hidden=mode.value!=='match';mode.onchange=function(){scores.hidden=mode.value!=='match';};
    var err=h('p','editor-error');err.setAttribute('role','alert');err.hidden=true;
    var save=h('button','btn primary',t('save'));save.type='submit';
    add(form,field(t('sessionType'),mode),scores,choices,field(t('localStart'),local),field(t('notes'),notes),err,add(h('div','button-row'),button(t('cancel'),closeDialog,'btn subtle'),save));
    function bad(key,el,values){err.hidden=false;err.textContent=t(key,values);if(el)el.focus();}
    form.onsubmit=async function(e){
      e.preventDefault();var patch=Object.create(null), sets=[];
      if(mode.value!==(r.mode||''))patch.mode=mode.value||undefined;
      if(local.value!==initialLocal){var d=validDate(local.value);if(local.value&&!d){bad('dateError',local);return;}patch.started=d?d.toISOString():null;}
      if(notes.value!==(r.notes||''))patch.notes=notes.value;
      Object.keys(choiceInputs).forEach(function(k){if(choiceInputs[k].value!==(r[k]||''))patch[k]=choiceInputs[k].value||undefined;});
      if(mode.value==='match'){
        for(var i=0;i<setEntries.length;i++){
          var entry=setEntries[i], out=copyRecord(entry.original), a=entry.us.value,b=entry.them.value;
          var invalid=[entry.us,entry.them].find(function(el){return !/^\d+$/.test(el.value)||Number(el.value)>Number(el.max);});
          if(invalid){bad('scoreError',invalid,{max:n(Number(invalid.max))});return;}
          out.us=+a;out.them=+b;
          if(entry.tie1.value||entry.tie2.value){
            if(!/^\d+$/.test(entry.tie1.value)||!/^\d+$/.test(entry.tie2.value)||!natural(+entry.tie1.value)||!natural(+entry.tie2.value)){bad('tieError',entry.tie1);return;}
            out.tiebreakUs=+entry.tie1.value;out.tiebreakThem=+entry.tie2.value;
          }else{delete out.tiebreakUs;delete out.tiebreakThem;}
          Object.keys(entry.names).forEach(function(k){if(entry.names[k].value!==String(entry.original[k]||''))out[k]=entry.names[k].value;});
          if(entry.role.value!==String(entry.original.role||''))out.role=entry.role.value;
          if(entry.format.value!==String(entry.original.matchFormat||''))out.matchFormat=entry.format.value;sets.push(out);
        }
        if(JSON.stringify(sets)!==JSON.stringify(r.sets||[]))patch.sets=sets;
      }
      save.disabled=true;
      try{
        await editRow(r.id,function(current){
          var next=copyRecord(current);Object.keys(patch).forEach(function(k){next=withFlag(next,k,patch[k]);if(patch[k]===undefined)delete next[k];});return next;
        });
        closeDialog();await changed();notify(t('saved'));
      }catch(ex){save.disabled=false;err.hidden=false;err.textContent=describe(ex);}
    };
    reportDialog(t('edit'),form);
  }
  function dateOffset(d,days) { var result=new Date(d.getFullYear(),d.getMonth(),d.getDate());result.setDate(result.getDate()+days);return result; }
  function inWindow(rows,start,end) {
    var a=localDay(start),b=localDay(end);
    return rows.filter(function(r){var d=validDate(r.started);return d && localDay(d)>=a && localDay(d)<=b;});
  }
  function averagePack(rows){
    function emptyStat(){return {sum:0,count:0,eligible:0,mean:null};}
    var output={power:emptyStat(),spin:emptyStat(),speed:emptyStat(),racket:emptyStat(),center:0,zones:0,playShots:0,zonesByKind:Object.create(null)};
    output.racket.total=0;
    function measure(stat,s,key){stat.eligible++;var v=readingValue(s,key);if(v!==null){stat.sum+=v;stat.count++;}}
    rows.forEach(function(r){
      var group=hitGroup(r);
      if(r.device==='POP'&&output.racket.total!==null){
        var total=popSequenceInfo(r).total;
        output.racket.total=natural(total)&&group.length<=total?output.racket.total+total:null;
      }
      group.forEach(function(s){
        if(r.device==='POP'){measure(output.racket,s,'racketSpeedKmh');return;}
        output.playShots++;
        measure(output.power,s,'powerPct');measure(output.spin,s,'spinPct');
        if(s.kind==='serve')measure(output.speed,s,'speedKmh');
        if(ZONES.indexOf(s.zone)>=0){
          var byKind=output.zonesByKind[s.kind]||(output.zonesByKind[s.kind]={center:0,located:0});
          output.zones++;byKind.located++;
          if(s.zone==='center'){output.center++;byKind.center++;}
        }
      });
    });
    [output.power,output.spin,output.speed,output.racket].forEach(function(stat){if(stat.count)stat.mean=stat.sum/stat.count;});return output;
  }
  function calendar(rows,start,end) {
    var box=panel(t('activityTitle')),grid=h('div','calendar'),groups=new Map();
    rows.forEach(function(r){var key=localDay(validDate(r.started));if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);});
    add(box,h('p','aside',t('calendarHelp')));
    var active=state.day && state.day>=localDay(start)&&state.day<=localDay(end)?state.day:localDay(end),status=h('p','aside spaced');
    for(var d=new Date(start);localDay(d)<=localDay(end);d=dateOffset(d,1)){
      (function(day){
        var key=localDay(day),v=totals(groups.get(key)||[]),line=t('dayLine',{date:dateText(day,false),sessions:n(v.count),shots:v.shotN===v.count?n(v.shots):(v.shotN?n(v.shots)+'*':'—')});
        var btn=h('button','day'+(v.count?' active':''));btn.type='button';btn.setAttribute('aria-label',line);btn.title=line;
        if(key===active){btn.classList.add('preview');btn.setAttribute('aria-pressed','true');status.textContent=line;}
        else btn.setAttribute('aria-pressed','false');
        add(btn,h('span','',n(day.getDate())),h('b','',v.count?n(v.count):'·'));btn.onclick=function(){
          state.day=key;Array.prototype.forEach.call(grid.children,function(c){c.classList.remove('preview');c.setAttribute('aria-pressed','false');});
          btn.classList.add('preview');btn.setAttribute('aria-pressed','true');status.textContent=line;
          if(v.shotN<v.count)status.textContent+=' · '+t('fromSessions',{n:n(v.shotN),total:n(v.count)});
        };add(grid,btn);
      })(new Date(d));
    }
    status.setAttribute('aria-live','polite');return add(box,grid,status);
  }
  function records(rows){
    var box=panel(t('records')),best={},coverage={},dated=rows.filter(function(r){return !!validDate(r.started);});
    function candidate(key,value,row,ordinal){
      if(!coverage[key])coverage[key]={measured:0,eligible:0};coverage[key].eligible++;
      if(!finite(value))return;coverage[key].measured++;
      if(!best[key]||value>best[key].value)best[key]={value:value,r:row,ordinal:ordinal};
    }
    dated.forEach(function(r){
      var list=strokes(r),amount=sessionShots(r);candidate('sessionShots',amount,r);
      if(amount>0)candidate('longSession',nonnegative(r.seconds),r);
      if(r.device==='POP'){
        var pop=isRecord(r.pop)?r.pop:{},peak=popPeak(r),index=peak===null?-1:list.findIndex(function(s){return readingValue(s,'racketSpeedKmh')===peak;});
        candidate('racketMax',peak,r,index<0?undefined:index+1);candidate('longestRally',natural(pop.best_rally)?pop.best_rally:null,r);
        candidate('piqScore',archivedPiq(r),r);candidate('piqMaximum',piqValue(pop.max_piq_score,10000),r);return;
      }
      var est=estimates(list,r.seconds);candidate('longestRally',est.known?est.longest:null,r);
      list.forEach(function(s,i){
        if(KINDS.indexOf(s.kind)<0)return;
        if(s.kind==='serve')candidate('maxServeSpeed',readingValue(s,'speedKmh'),r,i+1);
        var power=readingValue(s,'powerPct');candidate('maxPower',power,r,i+1);
        if(s.kind==='forehand')candidate('forePower',power,r,i+1);
        if(s.kind==='backhand')candidate('backPower',power,r,i+1);
        candidate('maxRpm',readingValue(s,'rpm'),r,i+1);
      });
    });
    var lines=Object.keys(best).map(function(key){
      var v=best[key],unit=['maxPower','forePower','backPower'].indexOf(key)>=0?'%':key==='maxRpm'?' '+t('rpm'):'',val=key==='longSession'?clockLabel(v.value):key==='maxServeSpeed'||key==='racketMax'?showSpeed(v.value)+' '+t(speedUnit()):n(v.value,1)+unit;
      var a=link(dateText(validDate(v.r.started),false)+' · '+v.r.device,reportLink(v.r.id,v.ordinal?'flow':key==='piqScore'||key==='piqMaximum'?'piqTab':'overview',v.ordinal),'shot-link');
      return [t(key),val,n(coverage[key].measured)+' / '+n(coverage[key].eligible),a];
    });
    return add(box,h('p','aside',t('recordsHelp')+' '+t('sessionsCount')+' · '+n(dated.length)+' / '+n(rows.length)),lines.length?table([t('reading'),t('value'),t('readingsN'),t('detail')],lines):h('p','soft spaced',t('noField')));
  }
  function goals(rows) {
    var limits={forehand:150,backhand:150,serve:10,volley:20,smash:5}, found={forehand:0,backhand:0,serve:0,volley:0,smash:0};
    rows.forEach(function(r){
      if(r.device!=='PLAY')return;var local=counts(strokes(r),'kind',KINDS);
      Object.keys(limits).forEach(function(k){found[k]+=local.values[k];});
    });
    var box=panel(t('goals')),ul=h('ul','breakdown');
    Object.keys(limits).forEach(function(k){var paint=h('i');paint.style.width=Math.min(100,found[k]*100/limits[k])+'%';
      add(ul,add(h('li'),add(h('div','bar-line'),h('span','',t(k)),h('span','bar-value',n(found[k])+' / '+n(limits[k])+' · '+n(found[k]*100/limits[k],1)+'%')),add(h('div','track'),paint)));});
    return add(box,h('p','aside',t('goalsHelp')),add(h('div','spaced'),ul));
  }
  function workload(rows,latest) {
    var box=panel(t('workload'));if(!latest)return add(box,h('p','soft',t('noDates')));
    var end=dateOffset(latest,0),start=dateOffset(end,-27),priorEnd=dateOffset(start,-1),priorStart=dateOffset(priorEnd,-27);
    var ranges=[[start,end],[priorStart,priorEnd]], lines=ranges.map(function(pair){
      var rr=inWindow(rows,pair[0],pair[1]),tot=totals(rr),sum=averagePack(rr);
      var main=n(tot.count)+' / '+(tot.secN||!tot.count?duration(tot.seconds):'—');
      var cadence=tot.matchedTime?n(tot.matchedShots*60/tot.matchedTime,1)+' · '+n(tot.matchedN):'—';
      return [dateText(pair[0],false)+' – '+dateText(pair[1],false),main,cadence,sum.power.count?n(sum.power.mean,1)+'% · '+n(sum.power.count):'—',sum.playShots?n(sum.center*100/sum.playShots,1)+'% · '+n(sum.center)+' / '+n(sum.playShots):'—'];
    });
    return add(box,h('p','aside',t('workloadGuide')),table([t('dates'),t('sessionsDuration'),t('cadence'),t('power'),t('centralShare')],lines));
  }
  function trendsPage(view) {
    var workouts=visibleRows().filter(inWorkoutHistory);
    var device=state.trendDevice||(workouts.some(function(r){return r.device==='PLAY';})?'PLAY':workouts.some(function(r){return r.device==='POP';})?'POP':'PLAY');
    var chosen=workouts.filter(function(r){return device==='all'||r.device===device;});
    var dated=recent(chosen.filter(function(r){return !!validDate(r.started);})),latest=dated.length?validDate(dated[0].started):null,today=new Date(),start=null,end=null,rows=[];
    add(view,head(t('trendTitle'),'',guideButton('trends')));var wrap=h('div','stack');add(view,wrap);
    var filters=state.filter==='all'?[]:[t(state.filter)];
    if(state.from)filters.push(t('from')+' '+state.from);
    if(state.until)filters.push(t('until')+' '+state.until);
    if(filters.length){
      var reset=button(t('reset'),resetFilters,'btn subtle');reset.id='trend-filter-reset';
      add(wrap,add(h('div','line-top'),h('span','soft',t('trendHistoryFilters',{filters:filters.join(' · ')})),reset));
      if(state.from&&state.until&&state.from>state.until)add(wrap,h('p','editor-error',t('invalidRange')));
    }
    var controls=h('div','controls trend-controls'),deviceSelect=select([['all',t('allDevices')],['PLAY','Babolat PLAY'],['POP','Babolat POP']],device,function(v){state.trendDevice=v;state.day='';state.trendPoint=null;draw();});
    deviceSelect.id='trend-device';add(controls,field(t('device'),deviceSelect));
    var periods=['last5','last10','days28','days30','thisMonth','allDated'],period=select(periods.map(function(k){return [k,t(k)];}),state.trend,function(k){state.trend=k;state.day='';state.trendPoint=null;draw();});
    period.id='trend-period';var periodName=t('windowPeriod'),periodTitle=h('span','',periodName);
    periodTitle.id='trend-period-title';period.setAttribute('aria-labelledby',periodTitle.id);
    add(controls,add(h('div','field'),periodTitle,steppedPicker(period,period.id,periodName,'previousPeriod','nextPeriod')));
    if(state.trend==='days28'){
      var anchor=select([['latest',t('latest')],['today',t('today')]],state.anchor,function(v){state.anchor=v;state.day='';state.trendPoint=null;draw();});anchor.id='trend-anchor';var anchorField=field(t('ending'),anchor);anchorField.classList.add('anchor-field');add(controls,anchorField);
      end=state.anchor==='latest'?latest:today;if(end){end=dateOffset(end,0);start=dateOffset(end,-27);rows=inWindow(dated,start,end);}
    }else if(state.trend==='days30'||state.trend==='thisMonth'){
      end=dateOffset(today,0);start=state.trend==='days30'?dateOffset(end,-29):new Date(end.getFullYear(),end.getMonth(),1);rows=inWindow(dated,start,end);
    }else if(state.trend==='allDated')rows=dated;
    else rows=dated.slice(0,state.trend==='last5'?5:10);
    add(wrap,trendPlot(rows,controls,device));
    var desc=start&&end?t('window',{first:dateText(start,false),last:dateText(end,false)}):t('ranked',{n:n(rows.length)});
    if(!dated.length)desc=t('noDates');add(wrap,h('p','aside',desc+' '+t('skippedDates',{n:n(chosen.length-dated.length)})),totalMetrics(rows));
    var agg=averagePack(rows),sums=totals(rows),card=panel(t('averages')),values=h('dl','metrics');
    function coverage(stat){return n(stat.count)+' / '+n(stat.eligible);}
    if(device!=='POP')add(values,metric(t('power'),n(agg.power.mean,1),'%',coverage(agg.power),true),
      metric(t('centralShare'),agg.playShots?n(100*agg.center/agg.playShots,1):'—','%',n(agg.center)+' / '+n(agg.playShots)),
      metric(t('spinMean'),n(agg.spin.mean,1),'/ 100',coverage(agg.spin)),metric(t('serveSpeed'),showSpeed(agg.speed.mean),t(speedUnit()),coverage(agg.speed)));
    if(device!=='PLAY')add(values,metric(t('storedRacketMean'),showSpeed(agg.racket.mean),t(speedUnit()),motionSpeedCoverage(agg.racket.count,agg.racket.eligible,agg.racket.total)));
    add(values,metric(t('cadence'),sums.matchedTime?n(sums.matchedShots*60/sums.matchedTime,1):'—','',t('weightedPace',{n:n(sums.matchedN)})));
    add(wrap,add(card,values,h('p','aside spaced',t('weighted'))));
    if(start&&end)add(wrap,calendar(rows,start,end));
    var shown=panel(t('trendSessions'));
    if(rows.length){var ul=h('ul','session-list');rows.forEach(function(r){add(ul,sessionItem(r,false));});add(shown,ul);}
    else add(shown,h('p','soft',t('noPeriod')));add(wrap,shown);
    add(wrap,workload(dated,latest),device!=='POP'&&formPanel(chosen),add(h('div','two-col'),records(chosen),device!=='POP'&&goals(chosen.filter(function(r){return r.device==='PLAY';}))));
  }
  function filePick(label,accept,multiple,handler,primary,directory) {
    var wrap=add(h('label','file-btn'+(primary?' primary':'')),icon(directory?'folder':'upload'),h('span','',label));
    var pick=input('file');pick.setAttribute('aria-label',label);if(accept)pick.accept=accept;pick.multiple=!!multiple;
    if(directory)pick.setAttribute('webkitdirectory','');
    pick.disabled=state.busy;wrap.setAttribute('aria-disabled',String(state.busy));
    pick.onchange=function(){var files=Array.prototype.slice.call(pick.files||[]);pick.value='';if(files.length)handler(files);};
    return add(wrap,pick);
  }
  async function importPlay(files,passive,screenGeneration) {
    if(state.busy || !files.length)return;
    if(screenGeneration===undefined)screenGeneration=syncGeneration;
    var savedIds=new Set();
    state.busy=true;var summary={added:0,merged:0,skipped:0,errors:[],unchecked:0,n:0,total:files.length,name:''};state.activity=summary;
    updateSyncNavigation();
    try{
      for(var i=0;i<files.length;i++){
        var file=files[i];summary.n=i+1;summary.name=file.name;drawActivity();
        try{
          if(!/\.bin$/i.test(file.name))throw fail('errType');
          var bytes=new Uint8Array(await readFile(file,false)),members=await decodeFileGroup(bytes);
          members.forEach(function(r){r.playReaderVersion=1;if(r.checksumVerified===false&&r.sourceChecksumVerified!==true)summary.unchecked++;});
          var result=await importRows(members,false);summary.added+=result.added;summary.merged+=result.merged;summary.skipped+=result.skipped||0;
          (result.savedIds||[]).forEach(function(id){savedIds.add(result.journalIds&&result.journalIds[id]||id);});
        }catch(e){summary.errors.push({name:file.name,err:e});}
      }
    }finally{state.busy=false;summary.finished=true;updateSyncNavigation();await changed();}
    if(!passive&&!summary.errors.length&&screenGeneration===syncGeneration){
      if(savedIds.size)rememberConnection('PLAY','usb');
      openSyncedReport(Array.from(savedIds),{device:'PLAY'},'usb');
    }
  }
  function restoredSummary(result){
    var unchanged=natural(result.unchanged)?result.unchanged:0;
    var message=t('restored',{added:n(result.added),merged:n(result.merged+unchanged)});
    if(result.skipped>unchanged)message+=' '+t('restoreSkipped',{n:n(result.skipped-unchanged)});
    return message;
  }
  function renderActivity() {
    var a=state.activity;if(!a)return null;
    var box=panel(t('importStatus')), status=h('div','activity');status.setAttribute('role','status');
    if(!a.finished){add(status,h('strong','',t('processing',{n:n(a.n),total:n(a.total),name:a.name})));var bar=h('progress');bar.max=a.total;bar.value=Math.max(0,a.n-1);add(status,bar);}
    add(status,h('p','aside',t('importTotals',{added:n(a.added),merged:n(a.merged),failed:n(a.errors.length)})+(a.skipped?' · '+t('tombstoned',{n:n(a.skipped)}):'')));
    if(a.unchecked)add(status,h('p','aside',t('uncheckedSources',{n:n(a.unchecked)})));
    if(a.errors.length){var ul=h('ul');a.errors.forEach(function(item){add(ul,h('li','',item.name+' · '+describe(item.err,'errFile')));});add(status,ul);}
    return add(box,status);
  }
  function drawActivity() {var host=document.getElementById('import-activity');if(host){clear(host);add(host,renderActivity());}else if(route().page==='sync')draw();}
  async function restoreFile(files) {
    if(state.busy||!files.length)return;state.busy=true;var backup;
    try{backup=await readBackup(await readFile(files[0],true));}
    catch(e){notify(describe(e,'errFormat'),true);return;}
    finally{state.busy=false;}
    ask(t('restoreTitle'),t('restoreBody',{n:n(backup.rows.length)}),t('restore'),async function(){
      var res=await importRows(backup.rows,true,false,backup.deletedIds,backup.extras);await changed();notify(restoredSummary(res));
    },false);
  }
  async function exportEnvelope(){
    var rows,meta;
    if(nativeStore){rows=bridge('list');meta=bridge('transferMeta');}
    else{
      var db=await openDB(),snapshot=await new Promise(function(resolve,reject){
        var tx=db.transaction(['sessions','deleted','handles'],'readonly'),sessions=tx.objectStore('sessions').getAll(),deleted=tx.objectStore('deleted').getAllKeys(),extras=tx.objectStore('handles').get('transfer-extras');
        tx.oncomplete=function(){resolve({rows:sessions.result,meta:{extras:extras.result,deletedIds:deleted.result}});};tx.onabort=function(){reject(tx.error||fail('errStorage'));};tx.onerror=function(){};
      });rows=snapshot.rows;meta=snapshot.meta;
    }
    if(!Array.isArray(rows)||!isRecord(meta))throw fail('errExport');
    var envelope=copyRecord(meta.extras,{format:'tennis-trace-journal',version:1,sessions:rows.map(repairArchivedPopDate)});
    if(Array.isArray(meta.deletedIds)&&meta.deletedIds.length)envelope.deletedIds=meta.deletedIds;
    return envelope;
  }
  async function exportBackup() {
    try{
      var data=JSON.stringify(await exportEnvelope());
      if(nativeStore){if(bridge('export',{data:data})!==true)throw fail('errExport');notify(t('saveDialog'));return;}
      var blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=h('a');a.href=url;
      a.download='tennis-trace-'+localDay(new Date())+'.json';document.body.appendChild(a);a.click();a.remove();
      window.setTimeout(function(){URL.revokeObjectURL(url);},30000);notify(t('backupStarted'));
    }catch(e){notify(describe(e,'errExport'),true);}
  }
  async function nativeAction(method) {
    try {
      if(method==='exportSqlite'){if(bridge('exportSqlite')===false)throw fail('errExport');notify(t('saveDialog'));}
      else window.TennisJournal[method]();
    }catch(e){notify(describe(e,method==='exportSqlite'?'errExport':'errFile'),true);}
  }
  async function directoryFiles(dir) {
    var found=[],iterator=dir.values(),next;
    while(!(next=await iterator.next()).done){var entry=next.value;
      if(entry.kind==='directory')found=found.concat(await directoryFiles(entry));
      else if(entry.kind==='file'&&/\.bin$/i.test(entry.name))found.push(await entry.getFile());
    }return found;
  }
  function handleStore(mode,action) {
    return openDB().then(function(db){return new Promise(function(resolve,reject){
      var tx=db.transaction('handles',mode),request=action(tx.objectStore('handles')),value;
      request.onsuccess=function(){value=request.result;};tx.oncomplete=function(){resolve(value);};
      tx.onabort=function(){reject(tx.error||fail('errStorage'));};tx.onerror=function(){};
    });});
  }
  var savedDirectory=null,directoryReading=false;
  async function readDirectory(reuse,passive) {
    if(state.busy||directoryReading)return;
    var screenGeneration=syncGeneration;
    directoryReading=true;
    try{
      var dir=reuse?savedDirectory:await window.showDirectoryPicker({mode:'read'});if(!dir)return;
      if(passive&&typeof dir.queryPermission!=='function')return;
      if(dir.queryPermission && await dir.queryPermission({mode:'read'})!=='granted'){
        if(passive)return;
        if(await dir.requestPermission({mode:'read'})!=='granted')throw fail('errDirPermission');
      }
      var files=await directoryFiles(dir);savedDirectory=dir;
      if(!reuse)try{await handleStore('readwrite',function(store){return store.put(dir,'play-folder');});}catch(_){}
      if(passive&&(screenGeneration!==syncGeneration||document.hidden))return;
      if(!files.length){if(!passive){notify(t('emptyFolder'));draw();}return;}
      await importPlay(files,passive,screenGeneration);
    }catch(e){if(!passive&&e.name!=='AbortError')notify(describe(e,'errFile'),true);}
    finally{directoryReading=false;}
  }
  function refreshGrantedFolder(){
    if(savedDirectory&&!document.hidden&&route().page==='sync'&&state.device==='PLAY'&&state.method==='usb')readDirectory(true,true);
  }
  function droppedEntry(entry) {
    if(entry.isFile)return new Promise(function(resolve,reject){entry.file(function(f){resolve(/\.bin$/i.test(f.name)?[f]:[]);},reject);});
    if(!entry.isDirectory)return Promise.resolve([]);
    var reader=entry.createReader();
    return (async function(){var result=[],batch;
      do{batch=await new Promise(function(resolve,reject){reader.readEntries(resolve,reject);});
        for(var i=0;i<batch.length;i++)result=result.concat(await droppedEntry(batch[i]));
      }while(batch.length);return result;
    })();
  }
  function addDrop(box) {
    box.addEventListener('dragover',function(e){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='copy';box.classList.add('dragging');});
    box.addEventListener('dragleave',function(){box.classList.remove('dragging');});
    box.addEventListener('drop',async function(e){
      e.preventDefault();box.classList.remove('dragging');if(state.busy||!e.dataTransfer)return;
      var screenGeneration=syncGeneration;
      var items=Array.prototype.slice.call(e.dataTransfer.items||[]),files=Array.prototype.slice.call(e.dataTransfer.files||[]);
      try{
        var entries=items.map(function(item){return typeof item.webkitGetAsEntry==='function'?item.webkitGetAsEntry():null;}).filter(Boolean);
        if(entries.length){files=[];for(var i=0;i<entries.length;i++)files=files.concat(await droppedEntry(entries[i]));}
        if(files.length)await importPlay(files,false,screenGeneration);else notify(t('emptyFolder'));
      }catch(ex){notify(describe(ex,'errFile'),true);}
    });return box;
  }
  var transportHost=null,transportKey='',syncScreen='',syncGeneration=0;
  function openSyncedReport(ids,receipt,method){
    if(!state.ready||dialogActive||route().page!=='sync'||state.device!==receipt.device||state.method!==method)return;
    var stored=new Map(state.rows.map(function(row){return [row.id,row];}));
    var candidates=ids.map(function(id){return stored.get(id);}).filter(function(r){return r&&r.device===receipt.device;});
    var latest=recent(candidates)[0];if(!latest)return;
    state.syncReceipt=method==='bluetooth'?{id:latest.id,changed:receipt.changed===true,counts:receipt.counts,clock:receipt.clock}:null;
    location.hash=reportLink(latest.id,'overview');
  }
  async function transportIngest(rows) {
    if(!Array.isArray(rows))throw fail('errInvalid');rows.forEach(validateSession);
    var result=await importRows(rows,false,true);await refresh(false);if(channel)channel.postMessage(1);return result;
  }
  var syncLabels={
    choose:['What would you like to sync?','Что синхронизировать?','¿Qué quieres sincronizar?'],
    workoutSaved:['Session saved to your journal','Тренировка сохранена в журнале','Sesión guardada en tu diario'],
    workoutKnown:['This session is already in your journal','Эта тренировка уже есть в журнале','Esta sesión ya está en tu diario'],
    transferDetails:['Sync details','Результат синхронизации','Detalles de la sincronización'],
    deviceHelp:['If you have both devices, sync them one at a time. Workouts from both will appear in Sessions.','Если у вас оба устройства, синхронизируйте их по очереди. Записи с обоих появятся в разделе «Тренировки».','Si tienes ambos dispositivos, sincronízalos de uno en uno. Sus entrenamientos aparecerán en «Sesiones».'],
    playFile:['Import from a file','Импорт из файла','Importar desde un archivo'],
    playFileHelp:['Connect the racket with a data cable and a USB OTG adapter. Tap “Choose .BIN files” and open LOG*.BIN on the BABOLAT drive. You can also choose files already copied to the phone.','Подключите ракетку кабелем с передачей данных через USB-OTG. Нажмите «Выбрать файлы .BIN» и откройте LOG*.BIN на диске BABOLAT. Можно выбрать и файлы, уже скопированные на телефон.','Conecta la raqueta con un cable de datos mediante USB OTG. Pulsa «Elegir archivos .BIN» y abre LOG*.BIN en la unidad BABOLAT. También puedes elegir archivos que ya hayas copiado al teléfono.'],
    chooseBins:['Choose .BIN files','Выбрать файлы .BIN','Elegir archivos .BIN'],
    clip:['Connect the USB clip','Подключите USB-клипсу','Conecta la pinza USB'],
    clipHelp:['Connect the clip to check whether the phone detects it. To load workouts from the wristband, choose Bluetooth.','Подключите клипсу по USB, чтобы проверить, видит ли её телефон. Для загрузки тренировок с браслета выберите Bluetooth.','Conecta la pinza por USB para comprobar si el teléfono la detecta. Para cargar entrenamientos de la pulsera, elige Bluetooth.'],
    checkUsb:['Check USB connection','Проверить USB-подключение','Comprobar la conexión USB'],
    toBluetooth:['Switch to Bluetooth','Перейти к Bluetooth','Ir a Bluetooth'],
    noUsb:['The phone has not detected a USB device.','Телефон не обнаружил USB-устройство.','El teléfono no ha detectado ningún dispositivo USB.']
  };
  function syncText(key){return syncLabels[key][prefs.language==='ru'?1:prefs.language==='es'?2:0];}
  var radioBusy=false,nativeSyncLocked=null;
  var transferNavigation='#navigation,#header-controls,.sync-selected,.sync-connection,.sync-usb .sync-actions';
  function transferBusy(){return radioBusy||!!(state.busy&&state.activity&&!state.activity.finished);}
  function updateSyncNavigation(){
    var locked=route().page==='sync'&&transferBusy();
    document.querySelectorAll(transferNavigation).forEach(function(el){
      el.inert=locked;
      if(locked)el.setAttribute('aria-disabled','true');else el.removeAttribute('aria-disabled');
    });
    if(nativeSyncLocked!==locked&&nativeStore&&typeof window.TennisJournal.setSyncBusy==='function'){
      window.TennisJournal.setSyncBusy(locked);nativeSyncLocked=locked;
    }
  }
  document.addEventListener('click',function(event){
    if(transferBusy()&&route().page==='sync'&&event.target.closest&&event.target.closest(transferNavigation)){
      event.preventDefault();event.stopPropagation();
    }
  },true);
  function syncModel(){return state.device==='PLAY'?'Babolat Pure Drive Play':'Babolat POP';}
  function sensorPanel() {
    var adapter=window.TennisTraceTransport;
    if(!adapter||typeof adapter.mount!=='function')return add(panel(t('live')),h('p','soft',t('livePending',{device:state.device})));
    var key=state.device+' '+prefs.language;
    if(!transportHost||key!==transportKey||!transportHost.querySelector('.tennis-radio')){
      if(transportHost && typeof adapter.unmount==='function')adapter.unmount(transportHost);
      transportHost=h('div','sync-transport');transportKey=key;
      var mountedHost=transportHost;
      try{adapter.mount(transportHost,{device:state.device,language:prefs.language,ingest:transportIngest,save:transportIngest,saveResult:saveChallenge,notify:notify,
        onConnectionUsed:function(device){rememberConnection(device,'bluetooth');},
        openSyncedSession:function(ids,receipt){if(transportHost===mountedHost)openSyncedReport(ids,receipt,'bluetooth');},
        openDiagnostics:function(){reportDialog(t('diagnostics'),diagPanel());},openSupport:function(){location.hash='data/about';}});}
      catch(e){add(transportHost,h('p','soft',t('livePending',{device:state.device})));}
    }
    return transportHost;
  }
  function syncPage(view) {
    add(view,head(t('sync')));var wrap=h('div','sync-flow');add(view,wrap);
    if(!state.device){add(wrap,modelSelection());return;}
    add(wrap,add(h('div','selected-device sync-selected'),h('strong','',syncModel()),
      button(t('changeDevice'),function(){state.device=null;state.method=null;draw();},'guide-link')));
    var methods=panel(t('connection'),'sync-connection'),g=group(t('connection'));
    ['bluetooth','usb'].forEach(function(k){add(g,markedButton(k==='usb'?'USB':'Bluetooth',state.method===k,function(){state.method=k;draw();}));});
    add(wrap,add(methods,g));
    if(!state.method)return;
    if(state.method==='bluetooth'){
      wrap.classList.add('sync-radio-flow');add(wrap,sensorPanel());if(state.device==='POP')add(wrap,challengePanel());return;
    }
    var box=h('section','sync-usb'),actions=h('div','sync-actions');add(wrap,box);
    if(state.device==='PLAY'){
      add(box,h('h2','',syncText('playFile')),h('p','sync-instructions',syncText('playFileHelp')));
      addDrop(box);
      add(actions,filePick(syncText('chooseBins'),'.bin,application/octet-stream',true,importPlay,true));
      if(!nativeStore){
        if(typeof window.showDirectoryPicker==='function'){
          add(actions,button(t('chooseFolder'),function(){readDirectory(false);},'guide-link'));
          if(savedDirectory)add(actions,button(t('refreshFolder'),function(){readDirectory(true);},'guide-link'));
        }else if('webkitdirectory' in document.createElement('input'))add(actions,filePick(t('chooseFolder'),'',true,function(fs){
          var bin=fs.filter(function(f){return /\.bin$/i.test(f.name);});if(bin.length)importPlay(bin);else notify(t('emptyFolder'));
        },false,true));
      }
    }else{
      var status=h('p','sync-result');status.hidden=true;status.setAttribute('role','status');
      add(box,h('h2','',syncText('clip')),h('p','sync-instructions',syncText('clipHelp')),status);
      if(nativeStore)add(actions,button(syncText('checkUsb'),function(){
        try{
          var info=bridge('diagnostics'),usb=info.usb||{},nDevices=Array.isArray(usb.devices)?usb.devices.length:0;
          status.textContent=usb.present?[t('usbDevices')+' '+n(nDevices),t('usbAccessories')+' '+n(usb.accessories||0)].join(' · '):syncText('noUsb');
        }catch(error){status.textContent=describe(error);}
        status.hidden=false;status.scrollIntoView({block:'nearest'});
      },'btn primary'));
      add(actions,button(syncText('toBluetooth'),function(){state.method='bluetooth';draw();},'guide-link'));
    }
    add(box,actions);var host=h('div');host.id='import-activity';add(wrap,add(host,renderActivity()));
  }
  window.TennisTraceSyncBack=function(){
    if(route().page!=='sync'||!state.device)return false;
    if(transferBusy())return true;
    if(state.method)state.method=null;else state.device=null;
    draw();window.scrollTo(0,0);return true;
  };
  async function copyText(value,selectManual){
    if(nativeStore){if(bridge('copy',{text:value})!==true)throw new Error();}
    else if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function')await navigator.clipboard.writeText(value);
    else{selectManual(value);if(!document.execCommand('copy'))throw new Error();}
  }
  function feedbackSummary(){
    var version=releaseInfo().appVersion;
    var lines=['Tennis Trace '+(/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(version)?version:'unknown')+' - '+(nativeStore?'Android':'HTML')];
    if(nativeStore){
      try{
        var info=bridge('diagnostics'),bt=info.bluetooth||{};
        if(natural(info.sdk)&&info.sdk<1000)lines.push('Android SDK '+info.sdk);
        var major=/^\d{1,4}(?=\.|$)/.exec(info.webView||'');
        if(major)lines.push('WebView '+major[0]);
        if(typeof bt.enabled==='boolean')lines.push('Bluetooth '+(bt.enabled?'on':'off'));
        if(typeof bt.permissionGranted==='boolean')lines.push('Bluetooth permission '+(bt.permissionGranted?'yes':'no'));
      }catch(_){ /* The app version is useful even without system data. */ }
    }else{
      lines.push('Web Bluetooth '+(navigator.bluetooth?'yes':'no'),'Web Serial '+(navigator.serial?'yes':'no'));
    }
    var transport=window.TennisTraceTransport;
    // observation() limits phase, stage and detail to known protocol codes.
    // Do not share timestamps, identifiers, transfer contents or user text.
    if(transport&&typeof transport.observation==='function')['PLAY','POP'].forEach(function(kind){
      try{
        var obs=transport.observation(kind);
        if(!obs)return;
        var stop=obs.lastStop||{},transfer=obs.lastTransfer||{};
        var codes=[obs.phase||stop.code];
        if(stop.code===obs.phase)codes.push(stop.stage,stop.detail);
        if(transfer.error&&transfer.error===obs.phase)codes.push(transfer.stage,transfer.detail);
        if(obs.clock&&obs.clock.status)codes.push(obs.clock.status);
        var fields=codes.filter(function(c,i){return typeof c==='string'&&/^[a-zA-Z]{2,28}$/.test(c)&&codes.indexOf(c)===i;});
        if(fields.length)lines.push(kind+' '+fields.join(' / '));
      }catch(_){ /* Connection history may be unavailable. */ }
    });
    return lines.join('\n');
  }
  function openFeedback(){
    var body=h('div','feedback-options'),intro=h('p','soft',t('feedbackPrivate'));
    function external(label,url,cls){
      var a=link(t(label),url,cls);a.rel='noopener noreferrer';
      if(!nativeStore)a.target='_blank';
      return a;
    }
    var form=document.querySelector('meta[name="feedback-form"]').content;
    var open=external('feedbackForm',form,'btn primary');open.id='feedback-form';
    var include=h('input'), details=h('div','feedback-diagnostics'), preview=h('textarea'), status=h('p','aside');
    include.type='checkbox';include.autocomplete='off';include.id='feedback-include';
    details.id='feedback-preview';details.hidden=true;include.setAttribute('aria-controls',details.id);
    status.setAttribute('role','status');status.hidden=true;
    preview.readOnly=true;preview.setAttribute('aria-label',t('diagCopyPreview'));
    include.addEventListener('change',function(){
      status.hidden=true;details.hidden=!include.checked;intro.hidden=include.checked;
      copy.hidden=!include.checked;
      preview.value=include.checked?feedbackSummary():'';
      preview.rows=1;
      preview.style.height='auto';
      if(include.checked)preview.style.height=(preview.scrollHeight+3)+'px';
      open.href=include.checked?form+'?diagnostics='+encodeURIComponent(preview.value):form;
    });
    var copy=button(t('copySummary'),async function(){
      if(!preview.value)return;
      function select(){preview.focus();preview.select();}
      copy.disabled=true;
      try{await copyText(preview.value,select);status.textContent=t('copied');}
      catch(_){select();status.textContent=t('copyManually');}
      finally{copy.disabled=false;status.hidden=false;}
    },'guide-link');
    copy.hidden=true;
    add(details,preview,h('p','aside',t('feedbackSummary')));
    add(body,add(h('label','feedback-include'),include,h('span','',t('shortDiagnostics'))),intro,
      details,open,copy,status,add(h('div','feedback-public'),external('feedbackPublic','https://github.com/ganeevit/tennistrace/issues','text-link'),h('p','aside',t('publicIssue'))));
    reportDialog(t('feedback'),body);
  }
  function diagPanel(){
    var box=h('div','stack'),content=h('div','diagnostic-sections'),feedback=h('p','soft'),output='',generation=0,manual;
    feedback.setAttribute('role','status');feedback.hidden=true;
    var phases={idle:'phaseIdle',permission:'phasePermission',enable:'phaseEnable',select:'phaseSelect',connecting:'phaseConnecting',services:'phaseServices',connected:'phaseConnected'};
    function display(v){return v==null||v===''?'—':typeof v==='boolean'?t(v?'diagYes':'diagNo'):String(v);}
    function section(key,rows){
      var dl=h('dl','diagnostic-rows');
      rows.forEach(function(pair){add(dl,add(h('div'),h('dt','',pair[0]),h('dd','',display(pair[1]))));});return add(h('section'),h('h3','',t(key)),dl);
    }
    function stamp(v){
      if(v==null||v==='')return null;var d=new Date(v);return Number.isNaN(d.getTime())?null:d.toLocaleString(prefs.language);
    }
    function platformText(v){
      if(typeof v!=='string')return null;
      return v.replace(/(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}/gi,'…').replace(/[\x00-\x1f\x7f]/g,' ').trim();
    }
    function snapshot(){
      if(!nativeStore)return {appVersion:releaseInfo().appVersion,storage:'IndexedDB',language:prefs.language,localTime:new Date().toLocaleString(prefs.language),
        secureContext:window.isSecureContext===true,webSerial:!!navigator.serial,webBluetooth:!!navigator.bluetooth};
      var v=bridge('diagnostics');if(!isRecord(v))throw fail('errStorage');
      var out={storage:'SQLite',language:prefs.language,appVersion:platformText(v.appVersion||v.version)};
      ['model','build','webView','android','localTime'].forEach(function(k){out[k]=platformText(v[k]);});
      ['versionCode','sdk'].forEach(function(k){if(natural(v[k]))out[k]=v[k];});
      var bt=isRecord(v.bluetooth)?v.bluetooth:{},radio={permissions:{}};
      ['available','enabled','permissionGranted'].forEach(function(k){radio[k]=typeof bt[k]==='boolean'?bt[k]:null;});
      radio.phase=own(phases,bt.phase)?bt.phase:null;
      ['lastAttempt','lastSuccess'].forEach(function(k){radio[k]=finite(bt[k])?bt[k]:null;});
      ['BLUETOOTH_SCAN','BLUETOOTH_CONNECT','ACCESS_FINE_LOCATION'].forEach(function(k){
        if(isRecord(bt.permissions)&&typeof bt.permissions[k]==='boolean')radio.permissions[k]=bt.permissions[k];
      });
      var usb=isRecord(v.usb)?v.usb:{};
      out.bluetooth=radio;out.usb={present:typeof usb.present==='boolean'?usb.present:null,accessories:natural(usb.accessories)?usb.accessories:null,
        devices:Array.isArray(usb.devices)?usb.devices.filter(isRecord).map(function(d){var item={};['vendorId','productId','class'].forEach(function(k){if(natural(d[k]))item[k]=d[k];});return item;}):null};
      return out;
    }
    function status(code){
      var keys={done:'diagDone',sync:'sync',clock:'diagCheckingClock',adjustClock:'diagCheckingClock',pick:'phaseSelect',disconnected:'diagDisconnected',cancelled:'diagCancelled',
        timeout:'diagTimeout',permission:'diagPermission',verification:'diagUnverified',clockUnknown:'diagUnverified',clockUnverified:'diagUnverified'};
      return own(keys,code)?t(keys[code]):t('diagProtocolStatus')+' ('+code+')';
    }
    function sensorRows(sample){
      var info=[];
      if(sample.phase)info.push([t('connectionStage'),status(sample.phase)]);
      if(sample.lastAttempt)info.push([t('lastAttempt'),stamp(sample.lastAttempt)]);
      if(sample.lastSuccess)info.push([t('lastConnection'),stamp(sample.lastSuccess)]);
      [['lastError','protocolError'],['lastStop','protocolStop']].forEach(function(pair){var event=sample[pair[0]];
        if(event)info.push([t(pair[1]),[status(event.code),stamp(event.at)].filter(Boolean).join(' · ')]);});
      var transfer=sample.lastTransfer;
      if(transfer){var c=transfer.counts||{},result;
        if(transfer.error)result=status(transfer.error);
        else if(c.partialRecordings||c.unknownRemovals||c.emptyTransfers||c.unserialized)result=t('diagIncomplete');
        else if(c.emptyDirectory===true&&!(c.received||c.saved||c.removed||c.retained||c.idleRecordings))result=t('diagEmpty');
        else result=t(natural(c.received)||natural(c.saved)||c.directoryChecked===true?'diagDone':'diagNoCounts');
        info.push([t('diagLastTransfer'),[result,stamp(transfer.at)].filter(Boolean).join(' · ')]);
        [['received','diagReceived'],['saved','diagSaved'],['removed','diagRemoved'],['retained','diagRetained'],['partialRecordings','diagPartial']].forEach(function(pair){
          if(natural(c[pair[0]]))info.push([t(pair[1]),c[pair[0]]]);});
      }
      var clk=sample.clock;if(clk){
        if(typeof clk.verified==='boolean')info.push([t('clockVerified'),clk.verified]);
        if(clk.at)info.push([t('clockCheckTime'),stamp(clk.at)]);
        if(clk.deviceTime)info.push([t('sensorTime'),stamp(clk.deviceTime)]);
        if(finite(clk.offsetSeconds))info.push([t('clockOffset'),n(clk.offsetSeconds,1)]);
        if(typeof clk.adjusted==='boolean')info.push([t('clockAdjusted'),clk.adjusted]);
        if(clk.status)info.push([t('clockStatus'),status(clk.status)]);
      }
      return info;
    }
    function hideManual(){if(manual){manual.remove();manual=null;}}
    function say(key){feedback.textContent=key?t(key):'';feedback.hidden=!key;}
    function selectManual(value){
      if(!manual){manual=h('textarea');manual.readOnly=true;manual.rows=7;manual.setAttribute('aria-label',t('diagCopyPreview'));add(box,manual);}
      manual.value=value;manual.focus();manual.select();return manual;
    }
    function read(){
      ++generation;output='';copyButton.disabled=true;hideManual();say(null);clear(content);
      try{
        var v=snapshot(),adapter=window.TennisTraceTransport,seen={};
        // observation() exposes validated protocol codes, counters and clock readings, without journal or radio payloads.
        if(adapter&&typeof adapter.observation==='function')['PLAY','POP'].forEach(function(kind){var sample=adapter.observation(kind);if(isRecord(sample)&&Object.keys(sample).length)seen[kind]=sample;});
        if(Object.keys(seen).length)v.sensorObservations=seen;
        var app=[[t('journalVersion'),v.appVersion],[t('storage'),v.storage],[t('language'),v.language]];
        if(nativeStore)app.push([t('releaseBuild'),v.versionCode],[t('system'),v.android?('Android '+v.android):null],
          [t('phoneModel'),v.model],['Android SDK',v.sdk],['WebView',v.webView],[t('systemBuild'),v.build]);
        else app.push(['Web Serial',v.webSerial],['Web Bluetooth',v.webBluetooth],[t('secureContext'),v.secureContext]);
        app.push([t('localTime'),v.localTime]);add(content,section('appAndDevice',app));
        if(nativeStore){
          var bt=v.bluetooth,usb=v.usb,radio=[[t('available'),bt.available],[t('enabled'),bt.enabled],[t('permission'),bt.permissionGranted],
            [t('connectionStage'),bt.phase?t(phases[bt.phase]):null],[t('lastAttempt'),stamp(bt.lastAttempt)],[t('lastConnection'),stamp(bt.lastSuccess)]];
          Object.keys(bt.permissions).forEach(function(k){radio.push([k,bt.permissions[k]]);});add(content,section('bluetoothTitle',radio));
          var ports=[[t('usbPresent'),usb.present],[t('usbAccessories'),usb.accessories],[t('usbDevices'),usb.devices?usb.devices.length:null]];
          (usb.devices||[]).forEach(function(d,i){ports.push(['USB '+n(i+1),[d.vendorId,d.productId,d.class].map(display).join(' / ')]);});add(content,section('usb',ports));
        }
        Object.keys(seen).forEach(function(kind){add(content,section(kind,sensorRows(seen[kind])));});
        if(!Object.keys(seen).length)add(content,h('p','soft',t('diagNoHistory')));
        output=JSON.stringify(v,null,2);var preview=h('pre','diagnostic-output',output);preview.tabIndex=0;
        add(content,add(h('details'),h('summary','',t('diagCopyPreview')),preview));copyButton.disabled=false;
      }catch(_){output='';clear(content);var message=h('p','',t('diagReadFailed'));message.setAttribute('role','alert');add(content,message);}
    }
    async function copy(){
      if(!output)return;var value=output,epoch=generation,focusButton=false;
      copyButton.disabled=true;
      try{
        await copyText(value,selectManual);
        if(epoch===generation&&box.isConnected){if(manual){hideManual();focusButton=true;}say('copied');}
      }catch(_){if(epoch===generation&&box.isConnected){selectManual(value);say('copyManually');}}
      finally{if(epoch===generation){copyButton.disabled=!output;if(focusButton)copyButton.focus();}}
    }
    var copyButton=button(t('copy'),copy,'guide-link');
    add(box,content,add(h('div','report-links'),button(t('refreshData'),read,'guide-link'),copyButton,button(t('feedback'),openFeedback,'guide-link')),feedback);read();return box;
  }
  function journalRestoreMenu(){
    var body=h('div','restore-choices'),accept='.json,.sqlite,.sqlite3,.db,application/json,application/vnd.sqlite3';
    function choice(title,description,element){
      element.classList.add('restore-choice');var img=element.querySelector('svg');if(img)img.remove();
      var label=element.querySelector('span');if(label){label.textContent=t(title);label.className='restore-label';}
      add(element,h('span','restore-description',t(description)));return element;
    }
    var journal=filePick(t('journalCopy'),accept,false,function(files){
      closeDialog();if(nativeStore)restoreFile(files);else restoreJournal(files);
    },false);
    add(body,choice('journalCopy','journalCopyHelp',journal));
    var pop=nativeStore?button(t('popArchive'),function(){closeDialog();nativeAction('choosePopArchive');},'btn'):
      filePick(t('popArchive'),'.sqlite,.sqlite3,.db,application/vnd.sqlite3',false,function(files){closeDialog();restoreSqlite(files,'pop');},false);
    add(body,choice('popArchive','popArchiveHelp',pop));
    reportDialog(t('restoreMenu'),body);
  }
  var installedVersion;
  function releaseInfo() {
    if (installedVersion) return installedVersion;
    var meta = document.querySelector('meta[name="application-version"]');
    var version = {appVersion: meta ? meta.content : ''};
    if (nativeStore) {
      try {
        var installed = bridge('version');
        if (installed && typeof installed.appVersion === 'string') version = installed;
      } catch (_) { /* A local HTML preview can run with an older native bridge. */ }
    }
    installedVersion = version;
    return version;
  }
  function dataPage(view){
    add(view,head(t('data')));var rows=h('div','data-menu'),actions=h('div','data-actions');
    var lang=select([['en','English'],['ru','Русский'],['es','Español']],prefs.language,function(v){setPref('language',v);});lang.id='setting-language';
    var units=select([['auto',t('autoUnits',{unit:t(defaultUnits())})],['kmh',t('kmh')],['mph',t('mph')]],prefs.units,function(v){setPref('units',v);});units.id='setting-units';
    var hand=group(t('hand'));hand.className='setting-hand';
    [['right','rightHand'],['left','leftHand']].forEach(function(pair){add(hand,markedButton(t(pair[1]),prefs.hand===pair[0],function(){setPref('hand',pair[0]);}));});
    if(nativeStore)add(rows,field(t('language'),lang));
    add(rows,field(t('units'),units),add(h('div','setting-row'),h('span','',t('hand')),hand));add(view,rows);
    var save=button(t('export'),function(){if(nativeStore)nativeAction('exportSqlite');else exportBackup();},'menu-button');save.title=t(nativeStore?'saveSqliteHelp':'saveJsonHelp');
    var restore=button(t('restoreMenu'),journalRestoreMenu,'menu-button');
    add(restore,h('small','restore-types',nativeStore?t('journalOrPop'):'Tennis Trace / POP'));
    add(actions,save,restore,button(t('diagnostics'),function(){reportDialog(t('diagnostics'),diagPanel());},'menu-button'),
      button(t('feedback'),openFeedback,'menu-button'));add(rows,actions);
    var meta=document.getElementById('about-local');if(meta){clear(meta);
      var version=releaseInfo(), versionText=t('appRelease',{version:version.appVersion});
      if(nativeStore && natural(version.versionCode))versionText+=' · '+t('appBuildNumber',{code:version.versionCode});
      add(meta,h('p','about-version',versionText),h('p','aside',t(nativeStore?'storedNative':'storedWeb')));
      if(nativeStore)add(meta,button(t('exportJson'),exportBackup,'guide-link'));
      else if(window.TennisTraceExamples)add(meta,link(t('exploreExample'),exampleLink('play','overview'),'text-link'));}
  }
  function archivedCell(v){return ArrayBuffer.isView(v)?{encoding:'base64',data:asBase64(v)}:v;}
  function sourceEvidence(row){
    var obj=Object.create(null);Object.keys(row).forEach(function(k){obj[k]=archivedCell(row[k]);});return obj;
  }
  async function evidenceDigest(value){return digestBytes(new TextEncoder().encode(JSON.stringify(value)));}
  function checkAbort(signal){if(signal&&signal.aborted){var err=new Error('cancelled');err.name='AbortError';throw err;}}
  function linkedPlaySource(record,core,activeRaw){
    if(!core.raw||core.raw===activeRaw||!isRecord(record.session)||!isRecord(record.session.play_log))return record;
    var description=record.session.play_log;
    return copyRecord(record,{session:copyRecord(record.session,{play_log:{encoding:'base64',data:core.raw,sha256:description.sha256}})});
  }
  function mergeProjection(saved,core,linkRow) {
    if(saved.device!==core.device)throw fail('errConflict');
    var primaryRaw=saved.raw||core.raw,addition=copyRecord(core);
    addition.legacyRecords=(core.legacyRecords||[]).map(function(entry){
      var rec=linkedPlaySource(entry,core,primaryRaw);
      var withSource=copyRecord(rec,{journalSourceId:core.id});if(linkRow)withSource.trace_session_link=sourceEvidence(linkRow);return withSource;
    });
    var out=mergeWire(saved,addition,false);
    var attached=new Map(addition.legacyRecords.map(function(item){return [item.fingerprint,item];}));
    if(Array.isArray(out.legacyRecords))out.legacyRecords=out.legacyRecords.map(function(existing){
      if(!isRecord(existing)||!attached.has(existing.fingerprint))return existing;
      var supplied=attached.get(existing.fingerprint),combined=mergeOpaque(existing,supplied);
      if(isRecord(supplied.session)&&isRecord(supplied.session.play_log)&&typeof supplied.session.play_log.data==='string')combined.session=copyRecord(combined.session,{play_log:supplied.session.play_log});
      return combined;
    });
    if(isRecord(saved.pop)&&isRecord(core.pop))out.pop=mergeOpaque(saved.pop,core.pop);
    if(isRecord(saved.legacyAnnotation)&&isRecord(core.legacyAnnotation))out.legacyAnnotation=mergeOpaque(saved.legacyAnnotation,core.legacyAnnotation);
    if(core.device==='PLAY'&&core.raw&&out.raw===core.raw&&out.id!==core.id&&/^play-[0-9a-f]{64}$/.test(core.id))out.playSourceId=core.id;
    if(core.device==='POP'&&out.id!==core.id&&core.pop&&out.pop)out.popSourceId=core.id;
    return out;
  }
  function onlyOne(map,key){var values=map.get(key);return values&&values.length===1?values[0]:null;}
  function indexValue(map,key,value){if(key==null)return;if(!map.has(key))map.set(key,[]);map.get(key).push(value);}
  async function restoreHybrid(tables,signal) {
    var modern=await convertSqlite({kind:'current',tables:tables},signal);
    var normalized=await convertSqlite({kind:'legacy',tables:tables},signal);
    var saved=new Map(),byRaw=new Map(),byPop=new Map(),corePopIds=[],popCounts=new Map(),links=new Map();
    for(var i=0;i<modern.rows.length;i++){
      var row=modern.rows[i];if(saved.has(row.id))throw fail('errInvalid',null,'saved_sessions.id',i);saved.set(row.id,row);
      if(row.journalEntryType==='challenge')continue;
      if(row.device==='PLAY'&&row.raw)indexValue(byRaw,row.raw,row.id);
      if(row.device==='POP'&&isRecord(row.pop)&&Object.keys(row.pop).length){
        var identity=await popIdentity(row.pop,new Map());indexValue(byPop,identity,row.id);
      }
    }
    for(var j=0;j<normalized.rows.length;j++){
      var legacy=normalized.rows[j],popId=legacy.device==='POP'&&isRecord(legacy.pop)&&Object.keys(legacy.pop).length?await popIdentity(legacy.pop,new Map()):null;
      corePopIds[j]=popId;if(popId)popCounts.set(popId,(popCounts.get(popId)||0)+1);
    }
    (tables.trace_session_links||[]).forEach(function(ln,index){
      var key=String(ln.session_id);
      if(ln.session_id==null||typeof ln.journal_id!=='string'||!ln.journal_id||typeof ln.origin_key!=='string'||links.has(key))throw fail('errInvalid',null,'trace_session_links',index);
      links.set(key,ln);
    });
    for(var k=0;k<normalized.rows.length;k++){
      checkAbort(signal);var core=normalized.rows[k],binding=links.get(String(tables.sessions[k].id));
      var target=binding&&saved.has(binding.journal_id)?binding.journal_id:null;
      if(!target&&saved.has(core.id))target=core.id;
      if(!target&&core.device==='PLAY'&&core.raw)target=onlyOne(byRaw,core.raw);
      if(!target&&corePopIds[k]&&popCounts.get(corePopIds[k])===1)target=onlyOne(byPop,corePopIds[k]);
      if(target){
        var existing=saved.get(target);if(existing.journalEntryType==='challenge')throw fail('errConflict');
        saved.set(target,mergeProjection(existing,core,binding));
      }else{
        if(binding&&core.legacyRecords&&core.legacyRecords[0])core.legacyRecords[0].trace_session_link=sourceEvidence(binding);
        saved.set(core.id,core);
      }
    }
    return {rows:Array.from(saved.values()).map(repairSession),deletedIds:Array.from(new Set(modern.deletedIds.concat(normalized.deletedIds))),extras:modern.extras};
  }
  async function convertSqlite(data,signal) {
    var rows=[],dead=[],extras=Object.create(null),tables=data.tables,occurrences=new Map();
    if(data.kind==='hybrid')return restoreHybrid(tables,signal);
    if(data.kind==='current'){
      var utf=new TextDecoder('utf-8',{fatal:true});
      tables.saved_sessions.forEach(function(rec,i){
        checkAbort(signal);var text=typeof rec.body==='string'?rec.body:ArrayBuffer.isView(rec.body)?utf.decode(rec.body):null;
        if(!text)throw fail('errInvalid',null,'saved_sessions.body',i);
        var row;try{row=JSON.parse(text);}catch(_){throw fail('errInvalid',null,'saved_sessions.body',i);}
        if(!isRecord(row)||row.id!==rec.id)throw fail('errInvalid',null,'saved_sessions.id',i);rows.push(validateSession(repairSession(row),i));
      });
      (tables.transfer_info||[]).forEach(function(rec){
        if(rec.id!=='envelope')return;var text=typeof rec.body==='string'?rec.body:ArrayBuffer.isView(rec.body)?utf.decode(rec.body):null;
        var parsed=parsedValue(text);if(!isRecord(parsed))throw fail('errInvalid',null,'transfer_info.body',0);
        extras=transferDetails(parsed,['format','version','sessions','deletedIds']);
      });
      (tables.deleted_sessions||[]).forEach(function(rec,i){if(typeof rec.id!=='string'||!rec.id)throw fail('errInvalid',null,'deleted_sessions.id',i);dead.push(rec.id);});
      if(tables.play_exclusion_proofs)extras.playExclusionProofs=mergePlayExclusionProofs(extras.playExclusionProofs,
        tables.play_exclusion_proofs.map(function(rec){return [rec.marker,rec.play_id,rec.ambiguous];}));
    }else if(data.kind==='pop'){
      var allowed=new Set(['local_id','start_time','duration_time','total_shot_count','forehand_count','backhand_count','serves_count','volley_count','smash_count','drop_count','best_rally','piq_score','max_piq_score','forehand_avg_score','backhand_avg_score','serve_avg_score','effective_playing_time','rate','activity_level','avg_racket_speed','max_racket_speed','avg_power','max_power','swing_entity_avg_json','swing_entity_max_json','rally_distribution_json','activity_statistics_spin_json','motions','remove_state']);
      KINDS.forEach(function(k){['avg','max'].forEach(function(stat){allowed.add(k+'_'+stat+'_speed');allowed.add(stat+'_'+k+'_speed');});});
      for(var i=0;i<tables.tb_activities.length;i++){
        checkAbort(signal);var activityRow=tables.tb_activities[i];
        if(own(activityRow,'remove_state')&&activityRow.remove_state!==0)continue;
        if(!(finite(activityRow.duration_time)&&activityRow.duration_time>=0)&&!natural(activityRow.total_shot_count))continue;
        var activity=Object.create(null);Object.keys(activityRow).forEach(function(k){if(allowed.has(k))activity[k]=archivedCell(activityRow[k]);});
        var result=await archivedPop(activity,occurrences);
        result.legacyRecords=[{fingerprint:await evidenceDigest(activity),table:'tb_activities',activity:activity}];rows.push(validateSession(result,i));
      }
    }else if(data.kind==='legacy'){
      var strokeGroups=new Map();(tables.play_strokes||[]).forEach(function(s){
        var key=String(s.session_id);if(!strokeGroups.has(key))strokeGroups.set(key,[]);strokeGroups.get(key).push(s);
      });
      for(var j=0;j<tables.sessions.length;j++){
        checkAbort(signal);var old=tables.sessions[j],source=typeof old.source==='string'?old.source.toLowerCase():'';
        if(source!=='play'&&source!=='pop')throw fail('errInvalid',null,'sessions.source',j);
        var evidence=sourceEvidence(old),linked=(strokeGroups.get(String(old.id))||[]).slice().sort(function(a,b){return Number(a.ordinal)-Number(b.ordinal);});
        var fallback=Object.create(null);['id','source','slot','started_at','duration_s','stroke_count','pop_json','play_log'].forEach(function(k){fallback[k]=k==='play_log'?null:(old[k]===undefined?null:archivedCell(old[k]));});
        var decoded=null,raw=null;
        if(source==='play'){
          if(old.play_log!=null){
            try{raw=ArrayBuffer.isView(old.play_log)?new Uint8Array(old.play_log.buffer,old.play_log.byteOffset,old.play_log.byteLength):fromBase64(old.play_log);}catch(_){throw fail('errInvalid',null,'sessions.play_log',j);}
            var hash=await digestBytes(raw);evidence.play_log={encoding:'base64',sessionField:'raw',sha256:hash};
            try{decoded=copyRecord(await decode(raw));decoded.playReaderVersion=1;}catch(_){}
            if(!decoded)decoded={id:'play-'+hash,device:'PLAY',started:null,seconds:null,shots:null,strokes:[]};decoded.raw=asBase64(raw);
          }else{
            var legacyId=await popIdentity(fallback,occurrences);decoded={id:'play-legacy-'+legacyId.slice(4),device:'PLAY',started:null,seconds:null,shots:null,strokes:[]};
          }
          if(decoded.playReaderVersion===1&&linked.length){
            var byOrdinal=new Map(linked.map(function(l){return [l.ordinal,l];}));
            decoded.strokes=strokes(decoded).map(function(stroke){
              var l=natural(stroke.rowIndex)?byOrdinal.get(stroke.rowIndex+1):null;
              return l&&finite(stroke.at)&&stroke.at===l.elapsed_s&&finite(l.spin_rpm)&&l.spin_rpm>0&&!finite(stroke.spinRpm)&&!finite(stroke.rpm)?copyRecord(stroke,{rpm:l.spin_rpm}):stroke;
            });
          }

        }else{
          var pop=parsedValue(old.pop_json);
          if(isRecord(pop)&&Object.keys(pop).length)decoded=await archivedPop(pop,occurrences);
          else decoded={id:await popIdentity(fallback,occurrences),device:'POP',started:null,seconds:null,shots:null,strokes:[]};
        }
        if(!validDate(decoded.started)&&decoded.playReaderVersion!==1&&validDate(old.started_at))decoded.started=old.started_at;
        if(!finite(decoded.seconds)&&finite(old.duration_s)&&old.duration_s>=0)decoded.seconds=old.duration_s;
        if(!natural(decoded.shots)&&natural(old.stroke_count))decoded.shots=old.stroke_count;
        var note=parsedValue(old.annotation_json);if(isRecord(note))decoded=archivedAnnotation(decoded,note);
        var rec={session:evidence};if(linked.length)rec.play_strokes=linked.map(sourceEvidence);
        rec.fingerprint=await evidenceDigest(rec);decoded.legacyRecords=[rec];if(decoded.device==='POP'&&popAlias(old.slot))decoded.legacyIdentity=old.slot;rows.push(validateSession(repairSession(decoded),j));
      }
    }else throw fail('errSqliteFormat');
    (tables.sync_exclusions||[]).forEach(function(rec,i){if(typeof rec.identity!=='string'||!rec.identity)throw fail('errInvalid',null,'sync_exclusions.identity',i);dead.push(rec.identity);});
    checkAbort(signal);return {rows:rows,deletedIds:dead,extras:extras};
  }
  async function restoreSqlite(files,kind) {
    if(!files.length||state.busy)return;state.busy=true;
    var ctrl=typeof AbortController==='function'?new AbortController():null,signal=ctrl&&ctrl.signal,cancelled=false;
    function cancel(){cancelled=true;if(ctrl)ctrl.abort();closeDialog();}
    var p=add(h('div','stack'),h('p','soft',t('readingSqlite')),button(t('cancel'),cancel,'btn subtle'));dialog(t('restoreMenu'),p,cancel);
    try{
      var bytes=new Uint8Array(await readFile(files[0],false,signal));if(cancelled)return;
      var parsed=await window.TennisTraceSqlite.read(bytes,{kind:kind,signal:signal});if(cancelled)return;
      var data=await convertSqlite(parsed,signal);if(cancelled)return;closeDialog();
      ask(t('restoreTitle'),t('restoreBody',{n:n(data.rows.length)}),t('restore'),async function(){
        var result=await importRows(data.rows,true,false,data.deletedIds,data.extras);await changed();notify(restoredSummary(result));
      },false);
    }catch(e){if(!cancelled&&e.name!=='AbortError'){closeDialog();notify(describe(e,e.message==='unsupported-sqlite'?'errSqliteFormat':'errSqlite'),true);}}
    finally{state.busy=false;}
  }
  async function restoreJournal(files) {
    if(!files.length)return;
    try{var header=new Uint8Array(await readFile(files[0].slice(0,16),false));
      if(String.fromCharCode.apply(null,header)==='SQLite format 3\u0000'){await restoreSqlite(files,'journal');return;}
      if(/\.(db|sqlite|sqlite3)$/i.test(files[0].name))throw fail('errSqlite');await restoreFile(files);
    }catch(e){notify(describe(e,'errFile'),true);}
  }
  var POP_SPINS={FLAT:'flat',LIFTED:'topspin',TOPSPIN:'topspin',SLICED:'slice',SLICE:'slice',WITHSPIN:'withSpin'};
  function popArchiveSpin(value){
    var key=typeof value==='string'?value.trim().toUpperCase():'';
    return own(POP_SPINS,key)?POP_SPINS[key]:'unclassified';
  }
  var popStrokeCache=new WeakMap();
  function popStrokes(r) {
    if(popStrokeCache.has(r))return popStrokeCache.get(r);
    // The shared importer pairs saved strokes and original POP motions by identity and
    // restores m/s independently of the display unit, including journals from 0.7.0.
    var normalized=typeof window.repairTennisJournalSession==='function'?window.repairTennisJournalSession(r):r;
    var list=Array.isArray(normalized.strokes)?normalized.strokes:[],result=list.filter(isRecord).map(function(s){
      var mps=nonnegative(s.racketSpeedMps),kmh=nonnegative(s.racketSpeedKmh);
      if(mps===null&&kmh!==null)mps=kmh/3.6;
      if(kmh===null&&mps!==null)kmh=mps*3.6;
      var effect=finite(s.effectSpeed)?s.effectSpeed:s.effect,score=null;
      if(['forehand','backhand','serve'].indexOf(s.kind)>=0&&mps!==null&&finite(effect)&&nonnegative(s.smoothness)!==null){
        score=Math.round((Math.min(1,mps/40)+Math.min(1,Math.abs(effect)/10)+Math.min(1,s.smoothness/10))*100/3);
      }
      if(s.movementScore===score&&s.racketSpeedKmh===kmh&&s.effect===effect)return s;
      return copyRecord(s,{racketSpeedKmh:kmh,movementScore:score,effect:effect});
    });
    popStrokeCache.set(r,result);return result;
  }
  async function digestBytes(bytes) {
    if(!window.crypto || !window.crypto.subtle)throw fail('errCrypto');
    var bytesOut=new Uint8Array(await window.crypto.subtle.digest('SHA-256',bytes));
    return Array.from(bytesOut,function(b){return b.toString(16).padStart(2,'0');}).join('');
  }
  function plainDecimal(numericValue) {
    var text=String(numericValue);if(!/[eE]/.test(text))return text;
    var parts=text.toLowerCase().split('e'), exp=Number(parts[1]),mantissa=parts[0],sign=mantissa[0]==='-'?'-':'';
    if(sign)mantissa=mantissa.slice(1);
    var dot=mantissa.indexOf('.'), digits=mantissa.replace('.',''), place=(dot<0?digits.length:dot)+exp;
    if(place<=0)return sign+'0.'+'0'.repeat(-place)+digits;
    if(place>=digits.length)return sign+digits+'0'.repeat(place-digits.length);
    return sign+digits.slice(0,place)+'.'+digits.slice(place);
  }
  async function popIdentity(pop,occurrences) {
    var parts=[],length=0,encoder=new TextEncoder();
    function bytes(b){parts.push(b);length+=b.length;}
    function integer(i){var a=new Uint8Array(4);new DataView(a.buffer).setInt32(0,i,false);bytes(a);}
    function field(v){if(v==null){integer(-1);return;}var a=encoder.encode(typeof v==='number'?plainDecimal(v):String(v));integer(a.length);bytes(a);}
    function typed(v,k){
      if(typeof v==='string' && (/_json$/.test(k||'') || k==='motions')){var parsed=parsedValue(v);if(isRecord(parsed)||Array.isArray(parsed))v=parsed;}
      if(v===null){field('z');return;}
      if(Array.isArray(v)){field('a');integer(v.length);v.forEach(function(x){typed(x);});return;}
      if(isRecord(v)){var keys=Object.keys(v).sort();field('o');integer(keys.length);keys.forEach(function(key){field(key);typed(v[key],key);});return;}
      if(typeof v==='boolean'){field('b');field(v?'true':'false');return;}
      if(typeof v==='number'){field('n');field(v);return;}field('s');field(v);
    }
    if(pop.local_id!=null && pop.start_time!=null){field('pop-occurrence-v1');['local_id','start_time','duration_time','total_shot_count'].forEach(function(k){field(pop[k]);});}
    else{field('pop-content-v1');typed(pop);}
    var all=new Uint8Array(length),offset=0;parts.forEach(function(a){all.set(a,offset);offset+=a.length;});
    var base=await digestBytes(all),rank=occurrences.get(base)||0;occurrences.set(base,rank+1);
    return 'pop-'+(rank?await digestBytes(encoder.encode(base+'/'+rank)):base);
  }
  function archivedAnnotation(r,value) {
    if(value==null)return r;
    var out=copyRecord(r);out.legacyAnnotation=value;
    if(!isRecord(value))return out;
    var mode=value.mode==='match'||value.mode==='training'?value.mode:value.kind;
    if(mode==='match'||mode==='training')out.mode=mode;
    if(typeof value.notes==='string')out.notes=value.notes;else if(typeof value.note==='string')out.notes=value.note;
    if(typeof value.favorite==='boolean')out.favorite=value.favorite;else if(typeof value.isFavorite==='boolean')out.favorite=value.isFavorite;
    if(typeof value.started==='string'&&validDate(value.started))out.started=value.started;
    if(value.format==='singles'||value.format==='doubles')out.matchFormat=value.format;
    else if(typeof value.doubles==='boolean')out.matchFormat=value.doubles?'doubles':'singles';
    if(value.place==='indoor'||value.place==='outdoor')out.venue=value.place;
    else if(typeof value.indoors==='boolean')out.venue=value.indoors?'indoor':'outdoor';
    function scorePair(str){
      var p=typeof str==='string'&&/^\s*(\d+)\s*[-–:]\s*(\d+)(?:\s*\((\d+)\))?\s*$/.exec(str);
      if(!p||!natural(+p[1])||!natural(+p[2]))return null;
      var set={us:+p[1],them:+p[2]};
      if(p[3]!=null)set.score=p[1]+':'+p[2]+'('+p[3]+')';
      return set;
    }
    if(Array.isArray(value.sets)){
      var sets=[];
      value.sets.forEach(function(s){
        if(!isRecord(s))return;var pair=natural(s.us)&&natural(s.them)?{us:s.us,them:s.them}:scorePair(s.score);
        if(pair){
          var set=copyRecord(s,pair);
          ['partner','opponent','opponent2'].forEach(function(k){if(typeof set[k]!=='string')delete set[k];});
          sets.push(set);
        }
      });if(sets.length)out.sets=sets;
    }
    if(!out.sets&&typeof value.score==='string'){
      var tokens=value.score.trim().split(/\s*[,;]\s*|\s+(?=\d+\s*[-–:])/),parsed=tokens.map(scorePair).filter(Boolean);
      if(parsed.length){
        parsed.forEach(function(set){['partner','opponent','opponent2'].forEach(function(k){if(typeof value[k]==='string')set[k]=value[k];});});
        out.sets=parsed;
      }
    }
    ['matchFormat','surface','venue','feeling'].forEach(function(k){if(typeof value[k]==='string')out[k]=value[k];});
    if(out.surface==='other')out.surface='otherSurface';
    if(out.feeling==='tough')out.feeling='difficult';
    return out;
  }
  function archivedPopDate(value) {
    if(typeof value!=='number'&&(typeof value!=='string'||!value.trim()))return null;
    var stamp=Number(value);
    if(!Number.isSafeInteger(stamp)||stamp<=0||stamp>253402300799999)return null;
    return new Date(stamp<10000000000?stamp*1000:stamp).toISOString();
  }
  function repairArchivedPopDate(row) {
    if(!isRecord(row)||row.device!=='POP'||!isRecord(row.pop)||row.popWire||row.challenge||
      (Array.isArray(row.journalEditedFields)&&row.journalEditedFields.indexOf('started')>=0)||
      (isRecord(row.legacyAnnotation)&&validDate(row.legacyAnnotation.started))||
      (isRecord(row.annotation)&&validDate(row.annotation.started)))return row;
    var raw=row.pop.start_time,corrected=archivedPopDate(raw);
    // Older imports ignored numeric strings and interpreted numeric seconds as milliseconds.
    if(typeof raw==='string'&&row.started==null&&corrected)return copyRecord(row,{started:corrected});
    if(finite(raw)&&typeof row.started==='string'&&row.started!==corrected){
      var previous=new Date(raw);
      if(finite(previous.getTime())&&/Z$/i.test(row.started)&&Date.parse(row.started)===previous.getTime()){
        if(corrected&&Date.parse(corrected)===previous.getTime())return row;
        return copyRecord(row,{started:corrected});
      }
    }
    return row;
  }
  async function archivedPop(pop,occurrences) {
    if(!isRecord(pop))throw fail('errInvalid',null,'pop',0);
    var id=await popIdentity(pop,occurrences),r={id:id,device:'POP',started:archivedPopDate(pop.start_time),seconds:finite(pop.duration_time)&&pop.duration_time>=0?pop.duration_time/1000:null,
      shots:natural(pop.total_shot_count)?pop.total_shot_count:null,strokes:[],pop:pop};
    if(finite(pop.piq_score))r.archivedPiq=pop.piq_score;
    r.strokes=popStrokes(r);return r;
  }
  async function readBackup(source) {
    var v;try{v=JSON.parse(source.replace(/^\uFEFF/,''));}catch(_){throw fail('errFormat');}
    if(isRecord(v)&&v.format==='tennis-trace-journal')return unpackBackup(v);
    if(!isRecord(v)||v.format!=='racket-journal'||[1,2,3,4].indexOf(v.version)<0||!Array.isArray(v.logs)||
      (v.pop!=null&&!Array.isArray(v.pop))||(v.annotations!=null&&!Array.isArray(v.annotations)))throw fail('errFormat');
    if((v.version===2||v.version===3)&&!Array.isArray(v.pop))throw fail('errFormat');
    var rows=[], i, pops=v.pop||[],annotations=v.annotations||[];
    if(v.version===3&&!Array.isArray(v.annotations)||
      (v.version>=3&&Array.isArray(v.annotations)&&annotations.length!==v.logs.length+pops.length))throw fail('errFormat');
    for(i=0;i<v.logs.length;i++){
      if(typeof v.logs[i]!=='string')throw fail('errInvalid',null,'logs',i);
      var bytes;try{bytes=fromBase64(v.logs[i]);}catch(_){throw fail('errInvalid',null,'logs',i);}
      var members=await decodeFileGroup(bytes);members.forEach(function(r,j){r.playReaderVersion=1;rows.push(j===0?archivedAnnotation(r,annotations[i]):r);});
    }
    var occurrences=new Map();for(i=0;i<pops.length;i++)rows.push(archivedAnnotation(await archivedPop(pops[i],occurrences),annotations[v.logs.length+i]));
    rows.forEach(validateSession);return {rows:rows,deletedIds:[],extras:transferDetails(v,['format','version','logs','pop','annotations'])};
  }
  function challengeSummary(raw) {
    if(!isRecord(raw)||!['forehand','backhand','serve'].includes(raw.kind)||![5,10,20,50].includes(raw.target)||!Array.isArray(raw.scores)||raw.scores.length>raw.target)throw fail('errChallengeCode');
    if(raw.scores.some(function(v){return v!==null&&(!finite(v)||v<0||v>100);})||
      (raw.sessionScore!=null&&(!finite(raw.sessionScore)||raw.sessionScore<0||raw.sessionScore>100)))throw fail('errChallengeCode');
    return {v:1,kind:raw.kind,target:raw.target,scores:raw.scores.slice(),sessionScore:raw.sessionScore==null?null:raw.sessionScore};
  }
  function makeToken() {
    var values=new Uint8Array(16);window.crypto.getRandomValues(values);
    return Array.from(values,function(v){return v.toString(16).padStart(2,'0');}).join('');
  }
  function peerCode(value) {
    var m=typeof value==='string'&&/^TT1\.(forehand|backhand|serve)\.(5|10|20|50)\.(\d{1,2})\.(\d{1,4})$/.exec(value.trim());
    if(!m||Number(m[3])>Number(m[2])||Number(m[4])>100*Number(m[3]))throw fail('errChallengeCode');
    return {kind:m[1],target:Number(m[2]),measured:Number(m[3]),sum:Number(m[4]),code:value.trim()};
  }
  async function saveChallenge(value) {
    var summary=challengeSummary(value),token=typeof value.token==='string'&&value.token.length<=128?value.token:makeToken();
    var date=validDate(value.started)?value.started:new Date().toISOString(),id='challenge-'+await evidenceDigest([token,date]);
    var row={id:id,device:'POP',started:date,seconds:null,shots:null,strokes:[],journalEntryType:'challenge',challenge:summary};
    if(value.peer){var peer=peerCode(value.peer);if(peer.kind!==summary.kind||peer.target!==summary.target)throw fail('errChallengeMatch');row.challengePeer=peer.code;}
    await updateRows(function(rows){
      var current=rows.find(function(r){return r.id===id || r.id==='challenge-'+token && r.journalEntryType==='challenge' && r.started===date;});if(current&&current.journalEntryType!=='challenge')throw fail('errConflict');
      if(current){id=current.id;row.id=current.id;}
      return {put:[copyRecord(current,row)],result:id};
    });state.challengeId=id;await changed();if(route().page==='sync')drawChallenge();return id;
  }
  function challengeResults(row) {
    var original=challengeSummary(row.challenge),peer;
    try{if(row.challengePeer)peer=typeof row.challengePeer==='string'?peerCode(row.challengePeer):challengeSummary(row.challengePeer);}catch(_){}
    function mean(c){if(Array.isArray(c.scores)){var valid=c.scores.filter(finite);return valid.length?n(valid.reduce(function(a,b){return a+b;},0)/valid.length,1)+' · '+n(valid.length):'—';}
      return c.measured?n(c.sum/c.measured,1)+' · '+n(c.measured):'—';}
    var box=h('div','stack'), stats=[[t('localResult'),n(original.scores.length)+' / '+n(original.target),n(original.sessionScore,1),mean(original)]];
    if(peer)stats.push([t('peerResult'),n(Array.isArray(peer.scores)?peer.scores.length:peer.measured)+' / '+n(peer.target),n(peer.sessionScore,1),mean(peer)]);
    add(box,table([t('result'),t('shots'),t('sessionMovement'),t('meanMovement')],stats));
    var detail=h('details');add(detail,h('summary','text-link',t('individualScores')),table([t('ordinal'),t('movementScore')],original.scores.map(function(v,i){return [n(i+1),n(v,1)];})));add(box,detail);
    return box;
  }
  function challengePanel() {
    var box=panel(t('savedChallenges'));box.id='challenge-panel';
    var saved=recent((state.challenges||[]).filter(function(r){try{challengeSummary(r.challenge);return true;}catch(_){return false;}}));
    if(saved.length){
      var selected=saved.find(function(r){return r.id===state.challengeId;})||saved[0];
      var choice=select(saved.map(function(r){return [r.id,dateText(validDate(r.started),false)+' · '+t(r.challenge.kind)+' · '+n(r.challenge.target)];}),selected.id,function(v){state.challengeId=v;drawChallenge();});
      add(box,add(h('div','stack spaced'),field(t('savedChallenges'),choice),challengeResults(selected)));
    }else box.hidden=true;return box;
  }
  function drawChallenge(){var el=document.getElementById('challenge-panel');if(el){var next=challengePanel();if(next)el.parentNode.replaceChild(next,el);else el.remove();}}
  function guideButton(section) {
    return button(t('metricGuide'),function(){
      var body=h('div','stack'),keys=section==='serves'?['attemptGuide','speedGuide','weighted']:section==='impact'?['zoneHint','impactShareGuide']:section==='spin'||section==='shots'?['spinGuide','shareGuide','speedGuide']:section==='flow'?['rallyGuide','flowHelp','segmentHelp']:section==='trends'?['weighted','workloadGuide','recordsHelp']:['shareGuide','speedGuide','weighted','rallyGuide'];
      keys.forEach(function(k){add(body,h('p','soft',t(k)));});add(body,button(t('close'),closeDialog,'btn subtle'));dialog(t('metricGuide'),body);
    },'guide-link');
  }
  function historyTotals(rows,filtered) {
    var v=totals(rows),box=h('div','history-total'),dl=h('dl','history-dl');
    var countLabel=rows.some(function(row){return !inWorkoutHistory(row);})?'shownRecords':'sessionsCount';
    [[t('totalShots'),v.shotN||!v.count?n(v.shots):'—'],[t(countLabel),n(v.count)],[t('courtTime'),v.secN||!v.count?duration(v.seconds):'—']].forEach(function(pair){
      var m=h('div');add(dl,add(m,h('dt','',pair[0]),h('dd','',pair[1])));});
    add(box,h('span','aside',t(filtered?'historyFilterTotals':'allTime')),dl);if(v.shotN<v.count||v.secN<v.count)add(box,h('p','aside',t('historyCoverage',{shots:n(v.shotN),time:n(v.secN),n:n(v.count)})));return box;
  }
  function centerHero(r) {
    var list=hitGroup(r),c=impactCounts(list),a=h('a','center-hero wide');a.href=reportLink(r.id,'impact');
    var title=h('span','',t('inStringsCenter')),value=h('strong','',c.total?n(c.values.center*100/c.total,1)+'%':'—');
    var sample=h('span','aside',t('ofTotalHits',{hits:countNoun(c.values.center,'hits'),total:n(c.total)}));
    return add(a,add(h('span','hero-value'),title,value,sample),racket(c,false,'all'),h('span','hero-chevron',VIS.symbols.next||'›'));
  }
  function breakdownTiles(r,list) {
    var c=counts(list,'kind',KINDS),box=panel(t('types'),'wide tile-panel'),grid=h('div','tile-grid'),kinds=KINDS,pop=isRecord(r.pop)?r.pop:{};
    if(r.device==='POP'){
      var summary=popKinds(r);c={values:summary.values,total:summary.total};kinds=KINDS.filter(function(k){return own(c.values,k)&&(k!=='dropShot'||c.values[k]>0);});
    }
    kinds.forEach(function(k){
      var count=c.values[k],pct=c.total&&count<=c.total?100*count/c.total:null,tab=r.device==='PLAY'?'impact':'shots';
      var a=h('a','stat-tile');a.href=isExample(r.id)?exampleLink(r.device.toLowerCase(),tab,null,k):reportLink(r.id,tab);a.onclick=function(){state.reportKind=k;};
      var paint=h('i');paint.style.width=(pct||0)+'%';
      add(a,h('strong','',t(k)),add(h('span','line-top'),h('span','',countNoun(count,'shots')),h('span','',finite(pct)?n(pct,1)+'%':'—')),add(h('span','track'),paint));add(grid,a);
    });
    add(box,grid);
    if(r.device==='PLAY'&&c.total!==list.length)add(box,h('p','aside spaced',t('measuredCount',{n:n(c.total),total:n(list.length)})));
    if(r.device==='POP'&&!summary.complete&&list.length){
      if(!kinds.length)add(box,h('p','aside',t('partialTypeTotals')));
      add(box,h('p','aside',motionCoverageText(list.length,summary.total)));
    }
    return box;
  }
  function centerByType(r) {
    var title=t('centerByType'),box=panel(title,'center-types'),grid=h('div','center-type-grid'),rows=[],shots=strokes(r);
    KINDS.forEach(function(k){var selected=shots.filter(function(s){return s.kind===k;}),c=impactCounts(selected);
      var center=n(c.values.center),total=n(c.total),share=c.total?n(c.values.center*100/c.total,1)+'%':'—';
      rows.push([t(k),center,total,share]);
      var bt=h('button','center-type-cell');bt.type='button';bt.id='center-type-'+k;bt.setAttribute('aria-pressed',String(state.reportKind===k));
      add(bt,h('strong','',t(k)),add(h('span','line-top'),h('span','',center+' / '+total),h('span','',share)));
      bt.onclick=function(){selectReportKind(k);};add(grid,bt);
    });
    var inspect=button(title,function(){
      var choices=rows.map(function(row,i){
        var k=KINDS[i],pick=button(row[0],function(){
          closeDialog(false,function(){if(route().id===r.id)selectReportKind(k);});
        },'guide-link');
        pick.setAttribute('aria-pressed',String(state.reportKind===k));
        return [pick,row[1],row[2],row[3]];
      });
      var sheet=table([t('strokeFilter'),t('center'),t('shots'),t('share')],choices);sheet.classList.add('center-inspection');
      sheet.querySelectorAll('tbody tr').forEach(function(tr){
        tr.onclick=function(e){if(!e.target.closest('button'))tr.querySelector('button').click();};
      });
      reportDialog(title,sheet);
    },'btn subtle center-inspect');
    inspect.id='center-inspect';inspect.setAttribute('aria-haspopup','dialog');
    return add(document.createDocumentFragment(),inspect,add(box,grid));
  }
  function popShotsReport(r,body){
    var pop=isRecord(r.pop)?r.pop:{},kind=state.reportKind,list=chosenStrokes(r),all=strokes(r),box=h('section','panel comparison-card'),speed=popSpeedSummary(r,kind,list);
    add(body,box);add(box,kindSelect(r,'shots-kind'),h('h2','',kind==='all'?t('allStrokes'):t(kind)));
    function addSpeeds(title,values){
      var speeds=h('dl','pop-shot-speeds');
      [['maximum',values.max],['mean',values.mean]].forEach(function(pair){
        var number=h('dd','',showSpeed(pair[1]));if(finite(pair[1]))add(number,h('small','',' '+t(speedUnit())));
        add(speeds,add(h('div'),h('dt','',t(pair[0])),number));
      });
      add(box,h('h3','',t(title)),speeds);
    }
    if(finite(speed.max)||finite(speed.mean)||speed.local.count)addSpeeds('racketSpeedLabel',speed);
    if(!speed.complete&&speed.local.count){
      addSpeeds('storedRacketSpeed',speed.local);
      add(box,h('p','aside',motionSpeedCoverage(speed.local.count,list.length,speed.total)));
    }
    var readings=popSpinStats(r,kind,list),total=readings.total;
    if(readings.source==='motion'||readings.source==='archive'){
      add(box,h('h3','spaced',t('strokesBySpin')));var strip=h('div','spin-strip'),legend=h('dl','pop-spin-list');
      REPORT_SPINS.forEach(function(k){var v=readings.values[k];if(!v&&SPIN_STYLES.indexOf(k)<0)return;
        if(v&&total>0){var sw=h('span','part-'+k,MARKS[k]);sw.style.width=100*v/total+'%';sw.setAttribute('aria-hidden','true');add(strip,sw);}
        add(legend,add(h('div'),add(h('dt'),spinLabel(k)),
          h('dd','',countNoun(v,'shots')+' · '+(total>0?n(100*v/total,1)+'%':'—'))));
      });add(box,strip,legend);
      if(total>0)add(box,h('p','aside',t('spinCoverage',{n:n(readings.known),total:n(total)})));
    }else add(box,h('p','aside spaced',t(readings.source==='partial'?'partialSpinTotals':'noField')));
    if(list.length&&(!natural(readings.scope)||readings.scope!==list.length))add(box,h('p','aside',motionCoverageText(list.length,readings.scope)));
    if(natural(pop.best_rally))add(box,h('p','aside spaced',t('longestRally')+' · '+countNoun(pop.best_rally,'shots')));
    if(all.length)add(box,add(h('div','report-links'),button(t('strokeLanes'),function(){openLanes(r,list);},'guide-link'),button(t('detailedReadings'),function(){reportReadings(r,list);},'guide-link')));

  }

  function piqReport(r,body) {
    var pop=isRecord(r.pop)?r.pop:{},score=archivedPiq(r),peak=piqValue(pop.max_piq_score,10000);
    var box=panel('PIQScore','piq-card'),ring=h('div','piq-ring');ring.setAttribute('role','img');ring.setAttribute('aria-label','PIQScore · '+n(score)+' / '+n(10000));
    ring.style.setProperty('--score',finite(score)?score/100+'%':'0%');add(ring,h('strong','',n(score)));
    var caption=h('div','piq-caption');add(caption,h('span','',t('piqScoreShort')),h('span','',t('piqMaximum')),h('strong','',pointsLabel(peak)));
    add(box,add(h('div','piq-hero'),ring,caption));
    var avg=parsedValue(pop.swing_entity_avg_json),max=parsedValue(pop.swing_entity_max_json);
    var keys=['speedScore','effectScore','styleScore'],labels=['componentSpeed','componentSpin','componentStyle'],colors=['#79d4fa','#d3b1fa','#efbd78'];
    if(isRecord(avg)){
      var parts=[];keys.forEach(function(k,i){var start=i*120,end=start+120,v=piqValue(avg[k],3333),fill=v===null?0:116*v/3333;
        parts.push(colors[i]+' '+start+'deg '+(start+fill)+'deg','#2c3b49 '+(start+fill)+'deg '+(end-2)+'deg','var(--surface) '+(end-2)+'deg '+end+'deg');});ring.style.background='conic-gradient('+parts.join(',')+')';
    }
    var rows=keys.map(function(key,i){var label=h('span','piq-component'),dot=h('i');dot.style.background=colors[i];add(label,dot,h('span','',t(labels[i])));
      return [label,n(isRecord(avg)?piqValue(avg[key],3333):null,1),n(isRecord(max)?piqValue(max[key],3333):null,1)];
    });add(box,table([t('piqComponent'),t('mean'),t('maximum')],rows),h('p','aside',t('piqComponentsScale')));add(body,box);
  }
  function motionCoverageText(measured,total){
    return natural(total)?t('motionCoverage',{n:n(measured),total:n(total)}):t('motionCountOnly',{n:n(measured)});
  }
  function sessionSpinStats(r,list){
    if(r.device==='POP')return popSpinStats(r,'all',list);
    var data=counts(list,'spin',SPIN_STYLES);
    return {values:data.values,known:data.total,total:sessionShots(r)};
  }
  function trendReading(r,key){
    var list=hitGroup(r);
    if(key==='shots')return sessionShots(r);
    if(key==='duration')return nonnegative(r.seconds);
    if(['forehand','backhand','serve'].indexOf(key)>=0){
      if(r.device==='POP'){
        var summary=popKinds(r);return own(summary.values,key)?summary.values[key]:null;
      }
      return list.length||sessionShots(r)===0?list.filter(function(s){return s.kind===key;}).length:null;
    }
    if(['flatShare','topspinShare','sliceShare'].indexOf(key)>=0){
      var spin=key.slice(0,-5),data=sessionSpinStats(r,list);
      return data.known?100*data.values[spin]/data.known:null;
    }
    if(key==='longestRally'){
      if(r.device==='POP')return isRecord(r.pop)&&natural(r.pop.best_rally)?r.pop.best_rally:null;
      var rally=estimates(list,r.seconds);return rally.known?rally.longest:null;
    }
    if(key==='piqScore')return r.device==='POP'?archivedPiq(r):null;
    if(key==='racketMax')return r.device==='POP'?popPeak(r):null;
    if(r.device!=='PLAY')return null;
    if(key==='power')return measured(list,'powerPct').mean;
    if(key==='centralShare'){var zones=impactCounts(list);return zones.total?100*zones.values.center/zones.total:null;}
    var speeds=measured(list.filter(function(s){return s.kind==='serve';}),'speedKmh');
    if(key==='serveSpeed')return speeds.mean;
    if(key==='maxServeSpeed')return speeds.max;
    return null;
  }
  function trendPlot(rows,controls,device){
    var box=panel('','trend-panel'),options=['shots','duration','forehand','backhand','serve','topspinShare','flatShare','sliceShare'];
    if(device!=='POP')options.push('centralShare','power','serveSpeed','maxServeSpeed');
    if(device!=='PLAY')options.push('piqScore','racketMax');
    options.push('longestRally');
    var metricKey=options.indexOf(state.trendMetric)>=0?state.trendMetric:'shots';
    var pick=select(options.map(function(k){return [k,t(k==='shots'?'shotCountLabel':k)];}),metricKey,function(k){state.trendMetric=k;state.trendPoint=null;draw();});
    pick.id='trend-metric';add(box,controls,field(t('reading'),pick));
    var sorted=rows.slice().reverse(),samples=sorted.map(function(r){return trendReading(r,metricKey);});
    var isSpin=['topspinShare','flatShare','sliceShare'].indexOf(metricKey)>=0,isSpeed=['serveSpeed','maxServeSpeed','racketMax'].indexOf(metricKey)>=0;
    function value(v){
      if(!finite(v))return '—';if(metricKey==='duration')return duration(v);if(isSpeed)return showSpeed(v)+' '+t(speedUnit());
      return n(v,1)+(metricKey==='power'||metricKey==='centralShare'||isSpin?'%':'');
    }
    if(isSpin)add(box,h('p','aside trend-denominator',t('knownSpinShare')));
    if(metricKey==='centralShare')add(box,h('p','aside trend-denominator',t('impactShareGuide')));
    var known=samples.filter(finite);add(box,h('p','aside spaced',t('plotCoverage',{n:n(known.length),total:n(rows.length)})));
    if(!rows.length){add(box,h('p','soft spaced',t('noPeriod')));return box;}
    if(!known.length){add(box,h('p','soft spaced',t('noField')));return box;}
    var max=0;known.forEach(function(v){if(v>max)max=v;});var top=max||1;
    var selection=sorted.findIndex(function(r){return r.id===state.trendPoint;});
    if(selection<0){selection=rows.length-1;while(!finite(samples[selection]))selection--;}
    var chart=svg('svg',{viewBox:'0 0 360 186',class:'trend-chart',role:'group','aria-label':t('trendMetric')+' · '+t(metricKey)});
    function sx(i){return samples.length===1?191:31+i*318/(samples.length-1);}
    function sy(v){return 158-Math.max(0,Math.min(1,v/top))*140;}
    function label(x,y,text,anchor){var el=svg('text',{x:x,y:y,fill:'#b0bdb4','font-size':9,'text-anchor':anchor||'start'});el.textContent=text;add(chart,el);}
    [0,.5,1].forEach(function(f){var y=158-f*140;add(chart,svg('path',{d:'M28 '+y+'h322',stroke:'#34463e','stroke-width':.8}));
      var v=top*f;label(2,y+3,metricKey==='duration'?clockLabel(v):isSpeed?showSpeed(v):n(v,1));});
    label(2,177,dateText(validDate(sorted[0].started),false));if(sorted.length>1)label(350,177,dateText(validDate(sorted[sorted.length-1].started),false),'end');
    var d='',connected=false;samples.forEach(function(v,i){if(!finite(v)){connected=false;return;}d+=(connected?'L':'M')+sx(i)+' '+sy(v)+' ';connected=true;});
    if(d)add(chart,svg('path',{d:d,fill:'none',stroke:'#81c4f4','stroke-width':2.2}));
    samples.forEach(function(v,i){if(!finite(v))return;
      var a=svg('a',{href:reportLink(sorted[i].id),tabindex:'0','aria-label':dateText(validDate(sorted[i].started),false)+' · '+value(v)});
      add(chart,add(a,svg('circle',{cx:sx(i),cy:sy(v),r:10,fill:'transparent'}),svg('circle',{cx:sx(i),cy:sy(v),r:3,fill:'#b1d9fa'})));
    });
    var cursor=svg('path',{'pointer-events':'none',stroke:'#cedbc9','stroke-width':1,'stroke-dasharray':'3 4'}),dot=svg('circle',{'pointer-events':'none',r:4.5,fill:'#f3f5ed'});add(chart,cursor,dot);
    var slider=input('range',selection);slider.min='0';slider.max=String(rows.length-1);slider.step='1';slider.setAttribute('aria-label',t('selectSession'));slider.className='trend-slider';
    var output=h('p','selection-line'),open=link(t('openSession'),'#sessions','text-link');
    function update(i){var r=sorted[i],v=samples[i],x=sx(i);state.trendPoint=r.id;cursor.setAttribute('d','M'+x+' 14v145');dot.setAttribute('cx',x);dot.setAttribute('cy',finite(v)?sy(v):158);dot.setAttribute('opacity',finite(v)?1:0);
      output.textContent=dateText(validDate(r.started),false)+' · '+t(metricKey)+' · '+value(v);
      if(isSpin){
        var detail=hitGroup(r),coverage=sessionSpinStats(r,detail);
        if(natural(coverage.known)&&natural(coverage.total))output.textContent+=' · '+t('spinClassified',{n:n(coverage.known),total:n(coverage.total)});
        else if(detail.length)output.textContent+=' · '+motionCoverageText(detail.length,coverage.scope);
      }
      slider.setAttribute('aria-valuetext',output.textContent);open.href=reportLink(r.id);}
    slider.oninput=function(){update(Number(slider.value));};chart.addEventListener('click',function(e){
      var rect=chart.getBoundingClientRect();if(!rect.width)return;var x=(e.clientX-rect.left)*360/rect.width;
      var i=Math.max(0,Math.min(sorted.length-1,Math.round((x-31)*(sorted.length-1)/318)));slider.value=String(i);update(i);
    });update(selection);add(box,chart,slider,output,open);return box;
  }
  function modelSelection() {
    var box=panel(syncText('choose'),'model-select sync-models'),grid=h('div','device-grid');
    [['PLAY','racket','Babolat Pure Drive Play'],['POP','wristband','Babolat POP']].forEach(function(pair){
      var a=h('button','device-card');a.type='button';var art=VIS.devices[pair[1]],img=h('img');img.alt='';if(art)img.src=art.image;
      add(a,img,h('strong','',t(pair[1])),h('span','aside',pair[2]));a.onclick=function(){state.device=pair[0];state.method=null;draw();};add(grid,a);
    });return add(box,grid,h('p','sync-instructions',syncText('deviceHelp')));
  }

  function activity(r,list) {
    var count=0,speedSum=0,readings=0;
    (list||strokes(r)).forEach(function(s){
      if(KINDS.indexOf(s.kind)<0)return;count++;
      var speed=readingValue(s,'sourceSpeedKmh');
      if(speed!==null){speedSum+=speed;readings++;}
    });
    return {points:r.device==='PLAY'&&count&&speedSum>0?Math.floor(count*Math.sqrt(speedSum/count)/3):null,count:count,readings:readings};
  }
  function activityBaseline(r,rows){
    var stamp=validDate(r.started),prior=[];
    if(stamp&&r.device==='PLAY'){
      prior=recent(rows.filter(function(other){
        var when=validDate(other.started);return other.id!==r.id&&other.device==='PLAY'&&when&&when<stamp&&sessionShots(other)>0;
      })).slice(0,5);
    }
    var points=prior.map(function(other){return activity(other).points;}).filter(finite).sort(function(a,b){return a-b;});
    var half=Math.floor(points.length/2),median=points.length?(points.length%2?points[half]:(points[half-1]+points[half])/2):null;
    var current=activity(r).points;
    return {median:median,count:points.length,considered:prior.length,change:finite(median)&&finite(current)?current-median:null};
  }
  function windowLoads(rows,a,b) {
    var list=inWindow(rows,a,b),days=new Set(),points=0,measuredN=0;
    list.forEach(function(r){
      if(sessionShots(r)>0)days.add(localDay(validDate(r.started)));
      var val=activity(r).points;if(finite(val)){points+=val;measuredN++;}
    });return {days:days.size,points:points,measured:measuredN,count:list.length};
  }
  function formStats(rows) {
    var dated=recent(rows.filter(function(r){return r.device==='PLAY'&&validDate(r.started);}));
    var games=dated.filter(function(r){return sessionShots(r)>0;}),last=games.slice(0,6),agg=averagePack(last);
    var result={score:null,frequency:null,current:null,previous:null,agg:agg,used:last.length};
    if(!games.length)return result;
    var end=validDate(games[0].started),start=dateOffset(end,-27),priorEnd=dateOffset(start,-1);
    result.current=windowLoads(games,start,end);result.previous=windowLoads(games,dateOffset(priorEnd,-27),priorEnd);
    var a=result.current,b=result.previous;
    if(a.measured && b.measured && b.days>0 && b.points>0)result.frequency=50*(Math.min(1,a.days/b.days)+Math.min(1,a.points/b.points));
    if(games.length>=2&&agg.power.count&&agg.zones&&finite(result.frequency))result.score=(agg.power.mean+100*agg.center/agg.zones+result.frequency)/3;
    return result;
  }
  function formPanel(rows) {
    var f=formStats(rows),a=f.agg,box=panel(t('formTitle'));
    add(box,metrics(metric(t('formTitle'),n(f.score,1),'/ 100','',true),metric(t('power'),n(a.power.count?a.power.mean:null,1),'%',t('sample',{n:n(a.power.count)})),
      metric(t('technique'),a.zones?n(100*a.center/a.zones,1):'—','%',t('zoneSample',{n:n(a.center),total:n(a.zones)})),metric(t('frequency'),n(f.frequency,1),'/ 100')));
    add(box,h('p','aside spaced',t('formGuide',{n:n(f.used)})));
    var types=KINDS.filter(function(k){return a.zonesByKind[k];}).map(function(k){
      var family=a.zonesByKind[k];
      return [t(k),n(family.center)+' / '+n(family.located),n(100*family.center/family.located,1)+'%'];
    });
    if(types.length)add(box,table([t('strokeFilter'),t('centerLocated'),t('technique')],types));
    if(f.current&&f.previous)add(box,table([t('windowPeriod'),t('playingDays'),t('activityPoints'),t('readingsN')],
      [[t('current28'),n(f.current.days),f.current.measured?n(f.current.points):'—',n(f.current.measured)],
      [t('prior28'),n(f.previous.days),f.previous.measured?n(f.previous.points):'—',n(f.previous.measured)]]));return box;
  }
  function zoneKey(zone,kind) {
    kind=scopeSide(kind||state.reportKind);
    if((zone==='left'||zone==='right')&&(kind==='forehand'||kind==='backhand')){
      var clockwise=(kind==='forehand')===(prefs.hand==='right');
      return (clockwise===(zone==='left'))?'lowerFace':'upperFace';
    }return zone;
  }
  function zoneLabel(zone,kind){return t(zoneKey(zone,kind));}
  function readingTable(list,device) {
    var rows=[];
    function addRow(label,field,eligible,unit,stat){
      var m=stat||measured(eligible,field);
      function format(v){return finite(v)?(speedField(field)?showSpeed(v):n(v,1))+(unit?' '+unit:''):'—';}
      rows.push([label,format(m.mean),format(m.max),n(m.count)+' / '+n(eligible.length)]);
    }
    if(device==='PLAY'){
      addRow(t('powerSingle'),'powerPct',list,'%');addRow(t('spinIntensity'),'spinPct',list,'/ 100');
      playSpeedReadings(list).forEach(function(speed){addRow(speed.label,'sourceSpeedKmh',speed.shots,t(speedUnit()),speed.stat);});
      addRow(t('rotation'),'rpm',list,t('rpm'));
    }else{
      addRow(t('racketSpeedLabel'),'racketSpeedKmh',list,t(speedUnit()));addRow(t('signedEffect'),'effect',list,'');
      addRow(t('smoothness'),'smoothness',list,'');addRow(t('movementScore'),'movementScore',list,'/ 100');
    }
    return table([t('reading'),t('mean'),t('maximum'),t('readingsN')],rows);
  }
  function timeHistogram(r) {
    var list=strokes(r),D=r.seconds,box=panel('','histogram-panel'),mode=state.histogram||'shots', modes=['shots','power','powerSpread','spinMean','serveSpeed','center','activityPoints'];
    var opts=select(modes.map(function(k){return [k,t(k)];}),mode,function(v){state.histogram=v;draw();});opts.id='bin-mode';var modeField=field(t('reading'),opts);modeField.className+=' histogram-select';modeField.querySelector('span').className='sr-only';add(box,add(h('div','chart-toolbar'),h('h2','',t('sessionCourse')),modeField));
    if(!finite(D)||D<=0){add(box,h('p','aside spaced',t('noField')));return box;}
    var width=60*Math.max(1,Math.ceil(D/960)),count=Math.max(1,Math.ceil(D/width)),bins=Array.from({length:count},function(){return [];});var timed=0,trusted=playTimes(list,D);
    list.forEach(function(s){if(!trusted.has(s))return;bins[Math.min(count-1,Math.floor(s.at/width))].push(s);timed++;});
    var stats=bins.map(function(items){
      if(mode==='shots')return {v:items.length,count:items.length};
      if(mode==='center'){var c=impactCounts(items);return {v:c.total?100*c.values.center/c.total:null,count:c.total};}
      if(mode==='activityPoints'){var active=activity(r,items);return {v:active.points,count:active.readings,total:active.count};}
      var key=mode==='spinMean'?'spinPct':mode==='serveSpeed'?'speedKmh':'powerPct',subset=mode==='serveSpeed'?items.filter(function(s){return s.kind==='serve';}):items,m=measured(subset,key);
      if(mode==='powerSpread'&&m.count){var sum=0;subset.forEach(function(s){var value=readingValue(s,'powerPct');if(value!==null)sum+=Math.pow(value-m.mean,2);});return {v:Math.sqrt(sum/m.count),count:m.count};}
      return {v:m.mean,count:m.count};
    });
    function display(v){if(!finite(v))return '—';if(mode==='shots')return n(v);if(mode==='activityPoints')return pointsLabel(v);if(mode==='serveSpeed')return showSpeed(v)+' '+t(speedUnit());return n(v,1)+(mode==='powerSpread'?' '+t('pctPoints'):mode==='spinMean'?' / 100':'%');}
    var big=Math.max.apply(null,stats.map(function(p){return finite(p.v)?p.v:0;}))||1,chart=h('div','bin-chart'),chosen=Math.min(state.binIndex||0,count-1),desc=h('p','selection-line'),btns=[];
    function show(i){
      chosen=i;state.binIndex=i;btns.forEach(function(bt,j){bt.setAttribute('aria-pressed',String(i===j));});
      var sample=mode==='activityPoints'?t('activityCoverage',{n:n(stats[i].count),total:n(stats[i].total)}):t('sample',{n:n(stats[i].count)});
      desc.textContent=clockLabel(i*width)+' – '+clockLabel(Math.min(D,(i+1)*width))+' · '+t(mode)+' · '+display(stats[i].v)+(mode==='shots'?'':' · '+sample);
      prev.disabled=i<=0;next.disabled=i>=count-1;
    }
    var prev=button(VIS.symbols.previous||'‹',function(){show(chosen-1);},'icon-btn'),next=button(VIS.symbols.next||'›',function(){show(chosen+1);},'icon-btn');
    prev.setAttribute('aria-label',t('previous'));next.setAttribute('aria-label',t('next'));
    stats.forEach(function(s,i){
      var bt=h('button','bin');bt.type='button';bt.setAttribute('aria-label',clockLabel(i*width)+' · '+display(s.v));
      var fill=h('i');fill.style.height=finite(s.v)?Math.max(s.v?5:1,s.v*100/big)+'%':'0%';bt.onclick=function(){show(i);};btns.push(bt);add(chart,add(bt,fill));
    });show(chosen);
    add(box,chart,add(h('div','line-top'),h('span','aside',clockLabel(0)),h('span','aside',t('binStep',{n:n(width/60)})),h('span','aside',clockLabel(D))),
      add(h('div','bin-controls'),prev,desc,next),timed<list.length&&h('p','aside spaced',t('histCoverage',{n:n(timed),total:n(list.length)})));return box;
  }
  Object.assign(words,{
    dropShot:['Drop shot','Укороченный удар','Dejada'],details:['Details','Детали','Detalles'],
    serveSpeed:['Mean serve ball speed','Средняя скорость мяча на подаче','Velocidad media de bola en el saque'],
    racketSpeed:['Mean racket speed','Средняя скорость ракетки','Velocidad media de raqueta'],
    racketMax:['Highest racket speed','Макс. скорость ракетки','Velocidad máxima de raqueta'],
    countShare:['Count and share','Число и доля','Cantidad y proporción'],countOnly:['Counts','Количество','Cantidades'],
    shareOnly:['Share','Доля','Proporción'],view:['Display','Отображение','Vista'],
    maxSpin:['Highest spin intensity','Макс. интенсивность вращения','Intensidad máxima del efecto'],
    rpmMean:['Mean measured spin rate','Средняя частота вращения','Velocidad media de giro medida'],
    rpm:['rpm','об/мин','rpm'],maxRpm:['Highest measured spin rate','Макс. частота вращения','Velocidad máxima de giro medida'],
    estimate:['Estimate','Оценка','Estimación'],firstEstimate:['First attempt, estimated','Первая попытка, оценка','Primer intento estimado'],
    secondEstimate:['Second attempt, estimated','Вторая попытка, оценка','Segundo intento estimado'],
    attemptGuide:['A serve 4–10 seconds after a first serve in the preceding record is an estimated second serve. A marker or a gap over 10 seconds starts a new pair. An unknown record or unreliable timing can leave the attempt undetermined.',
      'Подача через 4–10 секунд после первой подачи в предыдущей записи считается второй. Флажок или пауза дольше 10 секунд начинает новую пару. При неизвестной записи или ненадёжном времени попытка может остаться неопределённой.',
      'Se estima un segundo saque cuando el registro anterior es un primer saque de hace 4–10 segundos. Un marcador o una pausa superior a 10 segundos inicia otra pareja. Un registro desconocido o un tiempo poco fiable pueden dejar el intento sin determinar.'],
    elapsed:['Elapsed time','Время от начала','Tiempo transcurrido'],powerSingle:['Power','Мощность','Potencia'],
    spinIntensity:['Spin intensity','Интенсивность вращения','Intensidad del efecto'],smoothness:['Smoothness','Плавность','Fluidez'],
    intensity:['Intensity','Интенсивность','Intensidad'],movementScore:['Movement score','Оценка движения','Puntuación del movimiento'],
    shotNumber:['Stroke {n}','Удар {n}','Golpe {n}'],reading:['Measurement','Показатель','Medida'],value:['Value','Значение','Valor'],
    fiveMin:['Five-minute intervals','Пятиминутные интервалы','Intervalos de cinco minutos'],readingsN:['Measured count','Число измерений','Mediciones'],
    tagSegments:['Marker intervals','Интервалы по флажкам','Intervalos por marcadores'],segment:['Segment','Отрезок','Tramo'],
    segmentHelp:['Markers split the recording in source order. Each interval shows mean recorded power and center hits as a percentage of all its shots.','Флажки делят запись на интервалы в исходном порядке. В каждом интервале показаны средняя измеренная мощность и доля попаданий в центр от всех его ударов.','Los marcadores dividen la grabación en su orden original. Cada intervalo muestra la potencia media medida y el porcentaje de impactos centrales sobre todos sus golpes.'],
    ordinal:['Stroke no.','№ удара','N.º de golpe'],rallyTitle:['Estimated rallies','Оценка розыгрышей','Intercambios estimados'],
    longestRally:['Longest rally','Самый длинный розыгрыш','Intercambio más largo'],rallyTime:['Time in rallies','Время в розыгрышах','Tiempo en intercambios'],
    rallies:['Rallies','Розыгрыши','Intercambios'],
    rallyGuide:['Consecutive strokes form a rally when their recorded times increase by at most five seconds. A new serve, marker or unknown source record breaks the sequence.',
      'Последовательные удары образуют розыгрыш, если время каждого следующего удара больше предыдущего не более чем на пять секунд. Подача, маркер или неизвестная запись начинают новый отрезок.',
      'Los golpes consecutivos forman un intercambio si el tiempo avanza como máximo cinco segundos entre ellos. Un nuevo saque, marcador o registro desconocido interrumpe la secuencia.'],
    timedCoverage:['Strokes with timing and source order: {n} of {total}.','Удары с временем и порядком в исходном файле: {n} из {total}.','Golpes con tiempo y orden de origen: {n} de {total}.'],
    piqScore:['Archived PIQScore','Архивный PIQScore','PIQScore archivado'],archiveScale:['Stored score on the 0–10,000 scale','Сохранённая оценка по шкале 0–10 000','Puntuación guardada en la escala de 0 a 10 000'],
    piqSpeed:['SPEED','СКОРОСТЬ / SPEED','VELOCIDAD / SPEED'],piqSpin:['SPIN','ВРАЩЕНИЕ / SPIN','EFECTO / SPIN'],piqStyle:['STYLE','СТИЛЬ / STYLE','ESTILO / STYLE'],
    effectiveTime:['Active playing time','Чистое игровое время','Tiempo de juego efectivo'],activityLevel:['Recorded activity level','Уровень активности','Nivel de actividad registrado'],
    recordedRate:['Archived activity rate','Архивный темп активности','Ritmo de actividad archivado'],archivedPower:['Archived mean power','Архивная средняя мощность','Potencia media archivada'],
    maxPower:['Highest power','Макс. мощность','Potencia máxima'],piqMaximum:['Highest PIQScore','Макс. PIQScore','PIQScore máximo'],
    forehandScore:['Mean forehand score','Средняя оценка форхенда','Puntuación media de derecha'],
    backhandScore:['Mean backhand score','Средняя оценка бэкхенда','Puntuación media de revés'],serveScore:['Mean serve score','Средняя оценка подачи','Puntuación media de saque'],
    archivedActivity:['Archived activity','Архивная активность','Actividad archivada'],archivedShots:['Archived stroke totals','Архивные итоги ударов','Totales de golpes archivados'],
    archivedRallies:['Archived rally lengths','Длина розыгрышей в архиве','Duración de intercambios archivada'],
    mean:['Mean','Среднее','Media'],maximum:['Maximum','Максимум','Máximo'],
    matchFormat:['Match format','Формат матча','Modalidad'],surface:['Court surface','Покрытие','Superficie'],venue:['Court setting','Тип корта','Tipo de pista'],
    feeling:['How you felt','Самочувствие','Sensaciones'],singles:['Singles','Одиночный','Individual'],doubles:['Doubles','Парный','Dobles'],
    hard:['Hard','Хард','Dura'],clay:['Clay','Грунт','Tierra batida'],grass:['Grass','Трава','Hierba'],carpet:['Carpet','Ковёр','Moqueta'],
    otherSurface:['Other surface','Другое покрытие','Otra superficie'],indoor:['Indoors','В помещении','Cubierta'],outdoor:['Outdoors','На открытом воздухе','Al aire libre'],
    great:['Great','Отлично','Muy bien'],good:['Good','Хорошо','Bien'],neutral:['Neutral','Обычно','Normal'],tired:['Tired','Усталость','Cansancio'],
    difficult:['Difficult session','Тяжёлая тренировка','Sesión difícil'],role:['Your role','Ваша роль','Tu rol'],server:['Server','Подающий','Al saque'],receiver:['Receiver','Принимающий','Al resto'],
    tbUs:['Your tiebreak points','Ваши очки на тай-брейке','Tus puntos del desempate'],tbThem:['Opponents’ tiebreak points','Очки соперников на тай-брейке','Puntos rivales del desempate'],
    tieError:['Enter whole tiebreak points on both sides or leave both empty.','Введите целые очки тай-брейка с обеих сторон или оставьте оба поля пустыми.','Indica puntos enteros del desempate para ambos lados o deja ambos vacíos.'],
    records:['Personal records','Личные рекорды','Récords personales'],recordsHelp:['Best recorded values across all saved sessions for this device selection. Open the date to inspect the source.',
      'Лучшие показатели среди сохранённых тренировок для выбранных устройств. Нажмите дату, чтобы открыть исходную запись.','Mejores valores entre las sesiones guardadas de los dispositivos seleccionados. Abre la fecha para consultar el origen.'],
    sessionShots:['Most shots in a session','Больше всего ударов за тренировку','Más golpes en una sesión'],longSession:['Longest session','Самая длинная тренировка','Sesión más larga'],
    maxServeSpeed:['Highest serve ball speed','Макс. скорость мяча на подаче','Velocidad máxima de bola en el saque'],
    goals:['Cumulative objectives','Суммарные цели','Objetivos acumulados'],
    goalsHelp:['Recorded strokes across all saved sessions for the selected devices, including undated sessions.','Удары за все сохранённые тренировки на выбранных устройствах, включая тренировки без даты.','Golpes registrados en todas las sesiones guardadas de los dispositivos elegidos, incluidas las sesiones sin fecha.'],
    workload:['Two 28-day periods','Два периода по 28 дней','Dos períodos de 28 días'],
    workloadGuide:['Periods end at the latest dated session. Cadence uses shots per minute across sessions with both readings. Each mean or share is followed by its contributing count.',
      'Периоды отсчитываются от последней тренировки с датой. Темп — число ударов в минуту для тренировок с обоими показателями. После среднего или доли указано число учтённых наблюдений.',
      'Los períodos terminan en la última sesión con fecha. El ritmo usa golpes por minuto en sesiones con ambas mediciones. Cada media o proporción va seguida del número de observaciones.'],
    sessionsDuration:['Sessions / time','Тренировки / время','Sesiones / tiempo'],centralShare:['Center hits','Попадания в центр','Impactos centrales'],
    allDevices:['All devices','Все устройства','Todos los dispositivos'],days30:['Last 30 days','Последние 30 дней','Últimos 30 días'],
    thisMonth:['This month','Этот месяц','Este mes'],allDated:['All dated','Все с датой','Todas con fecha'],
    tombstoned:['Previously deleted: {n}','Ранее удалено: {n}','Eliminadas anteriormente: {n}'],
    emptyFolder:['No PLAY .bin recordings were found in this folder.','В этой папке не найдены записи PLAY в формате .bin.','No se encontraron grabaciones PLAY .bin en esta carpeta.'],
    errDirPermission:['Folder access was not granted. Choose the folder again or select individual files.','Доступ к папке не предоставлен. Выберите папку повторно или укажите отдельные файлы.','No se concedió acceso a la carpeta. Vuelve a elegirla o selecciona archivos sueltos.'],
    chooseFolder:['Choose folder','Выбрать папку','Elegir carpeta'],refreshFolder:['Refresh saved folder','Обновить из папки','Actualizar carpeta guardada'],
    dropFiles:['You can also drop .bin files or a folder here.','Сюда также можно перетащить файлы .bin или папку.','También puedes arrastrar aquí archivos .bin o una carpeta.'],
    sqliteExport:['Export SQLite','Экспортировать SQLite','Exportar SQLite'],popArchive:['Choose POP archive','Выбрать архив POP','Elegir archivo POP'],
    diagnostics:['Device diagnostics','Диагностика устройства','Diagnóstico del dispositivo'],
    diagnosticInfo:['Inspect platform, local time, connection and permission information before copying it.','Перед копированием просмотрите данные платформы, местного времени, соединений и разрешений.','Revisa los datos de plataforma, hora local, conexión y permisos antes de copiarlos.'],
    show:['Show details','Показать','Ver detalles'],copy:['Copy','Копировать','Copiar'],
    copied:['Copied to the clipboard.','Скопировано в буфер обмена.','Copiado al portapapeles.'],
    copyManually:['Select the displayed text and copy it manually.','Выделите показанный текст и скопируйте его вручную.','Selecciona el texto que aparece y cópialo manualmente.'],
    errCrypto:['This browser cannot calculate a stable file identity. Open the journal in a browser with local cryptography support and retry.',
      'Этот браузер не может рассчитать постоянный идентификатор файла. Откройте дневник в браузере с поддержкой локальных криптографических операций.',
      'Este navegador no puede calcular una identidad estable del archivo. Abre el diario en un navegador con criptografía local y vuelve a intentarlo.'],
    liveChallenge:['POP target challenge','Упражнение с целью POP','Reto de golpes POP'],challengeGuide:['Choose a stroke and target. Each distinct matching motion from the wristband counts once. Saved results can be compared using an offline code.',
      'Выберите удар и цель. Каждое подходящее движение с браслета засчитывается один раз. Сохранённые результаты сравниваются по коду без доступа к сети.',
      'Elige un golpe y un objetivo. Cada movimiento coincidente de la muñequera cuenta una vez. Los resultados guardados se pueden comparar con un código sin conexión.'],
    challengeUnavailable:['A connected POP live-motion adapter is required to start a challenge.','Для старта нужен адаптер живых движений подключённого POP.','Para empezar hace falta un adaptador de movimientos en directo de POP conectado.'],
    challengeStartError:['The challenge could not start. Check the wristband connection and retry.','Не удалось начать упражнение. Проверьте соединение с браслетом и повторите.','No se pudo iniciar el reto. Comprueba la conexión de la muñequera y vuelve a intentarlo.'],
    challengeEndError:['The wristband did not confirm a return to recording. Reconnect and check its status.','Браслет не подтвердил возврат к записи. Подключитесь снова и проверьте состояние.','La muñequera no confirmó la vuelta al modo de grabación. Vuelve a conectarla y comprueba su estado.'],
    challengeListening:['Listening for matching strokes…','Ожидаем подходящие удары…','Esperando golpes del tipo seleccionado…'],
    challengePreparing:['Updating the wristband…','Обмен с браслетом…','Actualizando la muñequera…'],
    target:['Target count','Цель в ударах','Cantidad objetivo'],begin:['Start challenge','Начать упражнение','Iniciar reto'],
    finish:['Finish now','Завершить','Finalizar ahora'],savedChallenges:['Saved challenges','Сохранённые упражнения','Retos guardados'],
    localResult:['Your result','Ваш результат','Tu resultado'],peerResult:['Peer result','Результат партнёра','Resultado de la otra persona'],
    result:['Result','Результат','Resultado'],sessionMovement:['Session movement score','Оценка движения за тренировку','Puntuación de movimiento de la sesión'],
    meanMovement:['Mean movement score · readings','Средняя оценка движения · измерений','Puntuación media de movimiento · mediciones'],
    individualScores:['Individual motion scores','Оценки отдельных движений','Puntuaciones por movimiento'],
    resultCode:['Your portable result code','Ваш переносимый код результата','Tu código de resultado portátil'],
    peerCode:['Peer result code','Код результата партнёра','Código de la otra persona'],compare:['Save comparison','Сохранить сравнение','Guardar comparación'],
    errChallengeCode:['This result code is invalid. Copy the complete TT1 code and retry.','Код результата недействителен. Скопируйте код TT1 целиком и повторите.','El código de resultado no es válido. Copia el código TT1 completo y vuelve a intentarlo.'],
    errChallengeMatch:['Compare results for the same stroke type and target count.','Для сравнения выберите одинаковый тип удара и одинаковую цель.','Compara resultados con el mismo tipo de golpe y la misma cantidad objetivo.']
  });
  Object.assign(words,{
    metricGuide:['Metric guide','О показателях','Guía de métricas'],shareGuide:['Shares use only strokes classified for the relevant measurement. The count beneath a breakdown shows its denominator.','Доли рассчитаны только по ударам с соответствующей классификацией. Под разбивкой указано число учтённых ударов.','Las proporciones usan los golpes clasificados para esa medida. Bajo cada desglose se indica el denominador.'],
    speedGuide:['PLAY reports ball speed for serves and recorded speed for other shots. POP reports racket speed. The unit follows your preference.','Для подач PLAY показывает скорость мяча, для других ударов — зарегистрированную скорость. POP показывает скорость ракетки. Единица выбирается в параметрах.','PLAY muestra la velocidad de bola en el saque y la velocidad registrada en los demás golpes. POP muestra la velocidad de la raqueta. La unidad depende de tus ajustes.'],
    spinGuide:['Slice uses a backslash, flat a vertical line and topspin a forward slash. Spin intensity uses a 0–100 scale. A measured rotation rate is shown in rpm when available.','Слайс обозначен обратной косой чертой, плоский удар (Flat) — вертикальной, топспин — прямой косой. Интенсивность вращения указывается по шкале от 0 до 100. Измеренная частота указывается в оборотах в минуту.','El cortado lleva una barra inversa, el plano una línea vertical y el liftado una barra inclinada. La intensidad se expresa en una escala de 0 a 100. La velocidad de giro medida se muestra en rpm.'],
    totalShots:['Total shots','Всего ударов','Golpes totales'],allTime:['All time','За всё время','Todo el período'],oneSession:['Session','Тренировка','Sesión'],
    historyCoverage:['Shot totals: {shots}/{n} sessions. Timed: {time}/{n}.','Удары известны для {shots}/{n} тренировок. Время: {time}/{n}.','Total de golpes: {shots}/{n} sesiones. Tiempo: {time}/{n}.'],
    inCenter:['In the center','В центре','En el centro'],zoneSample:['{n} of {total} located hits','{n} из {total} попаданий с известной зоной','{n} de {total} impactos localizados'],
    centerByType:['Center hits by stroke type','Центр по типам ударов','Impactos centrales por tipo de golpe'],
    piqTab:['PIQ','PIQ','PIQ'],piqComponent:['PIQ component','Компонент PIQ','Componente PIQ'],
    piqHelp:['Scores and components come from the selected archived activity. Missing values are shown with a dash.','Оценки и компоненты взяты из выбранной архивной записи. Пропущенные значения отмечены прочерком.','Las puntuaciones y componentes proceden de la actividad archivada. Los valores ausentes se indican con un guion.'],
    trendTitle:['Session trends','Динамика тренировок','Tendencias de sesiones'],trendMetric:['Session comparison','Сравнение тренировок','Comparación de sesiones'],
    trendHistoryFilters:['History filters · {filters}','Фильтры истории · {filters}','Filtros del historial · {filters}'],
    plotCoverage:['Sessions in period: {total}. With a reading: {n}.','Тренировок за период: {total}. С измерением: {n}.','Sesiones en el período: {total}. Con medición: {n}.'],
    selectSession:['Select a session on the chart','Выбрать тренировку на графике','Seleccionar sesión en el gráfico'],openSession:['Open session','Открыть тренировку','Abrir sesión'],
    whichDevice:['Which device do you want to sync?','Какое устройство синхронизировать?','¿Qué dispositivo quieres sincronizar?'],
    racket:['Racket','Ракетка','Raqueta'],wristband:['Wristband','Браслет','Muñequera'],changeDevice:['Change device','Сменить устройство','Cambiar dispositivo'],
    deviceGuide:['Select one device at a time. Recordings from both devices appear in Sessions.','Выбирайте по одному устройству. Записи обоих устройств появятся в списке тренировок.','Selecciona un dispositivo cada vez. Las grabaciones de ambos aparecen en Sesiones.'],
    connection:['Connection method','Способ подключения','Método de conexión'],usbPop:['USB clip','USB-клипса','Pinza USB'],
    usbPopHelp:['The clip can charge the wristband. Workout transfer through the clip has not been validated.','Клипса может заряжать браслет. Перенос тренировок через неё пока не подтверждён.','La pinza puede cargar la muñequera. La transferencia de entrenamientos mediante la pinza sigue pendiente de validación.']
  });
  Object.assign(words,{
    spinCoverage:['Spin classified for {n} of {total} strokes. All shares use the {total} strokes selected.','Тип вращения известен для {n} из {total} ударов. Доли рассчитаны от всех выбранных ударов ({total}).','Efecto clasificado en {n} de {total} golpes. Las proporciones usan los {total} golpes seleccionados.'],
    upperFace:['Top','Верх','Arriba'],lowerFace:['Bottom','Низ','Abajo'],
    zoneColor:['The brighter the blue, the more often you hit that zone. Tap a zone for details.','Чем ярче голубая заливка, тем чаще мяч попадал в эту зону. Нажмите на зону для подробностей.','Cuanto más claro es el azul, más impactos hubo en esa zona. Toca una zona para ver los detalles.'],
    activityPoints:['PLAY activity points','Очки активности PLAY','Puntos de actividad PLAY'],activityCoverage:['Positive speed readings: {n} / {total} strokes','Положительные показания скорости: {n} / {total} ударов','Mediciones de velocidad positivas: {n} / {total} golpes'],
    technique:['Technique','Техника','Técnica'],centerLocated:['Center hits / located shots','Центр / удары с известной зоной','Impactos centrales / golpes localizados'],
    formTitle:['Tennis Trace form','Форма Tennis Trace','Forma Tennis Trace'],frequency:['Frequency and workload','Частота и нагрузка','Frecuencia y carga'],
    formGuide:['Power and technique use the latest {n} dated PLAY sessions with shots, up to six. Technique is the percentage of shots with a known zone that hit the center. Form averages power, technique and the frequency and workload score. That score compares playing days and activity points in two consecutive 28-day periods ending with the latest game.',
      'Мощность и техника рассчитаны по последним датированным играм PLAY с ударами (до шести, здесь {n}). Техника — доля попаданий в центр среди ударов с известной зоной. Форма — среднее мощности, техники и показателя частоты и нагрузки. Этот показатель сравнивает дни игры и баллы активности за два последовательных 28-дневных периода до даты последней игры включительно.',
      'La potencia y la técnica usan las últimas {n} sesiones PLAY con fecha y golpes, hasta seis. La técnica es el porcentaje de impactos centrales entre los golpes con zona conocida. La forma promedia la potencia, la técnica y la puntuación de frecuencia y carga. Esta última compara los días de juego y los puntos de actividad en dos períodos consecutivos de 28 días que terminan en la fecha del último partido.'],
    windowPeriod:['Period','Период','Período'],playingDays:['Playing days','Дни игры','Días de juego'],current28:['Latest 28 days','Последние 28 дней','Últimos 28 días'],prior28:['Previous 28 days','Предыдущие 28 дней','28 días anteriores'],
    ballSpeed:['Serve ball speed','Скорость мяча на подаче','Velocidad de bola en el saque'],rotation:['Measured spin rate','Измеренная частота вращения','Velocidad de giro medida'],
    timeline:['Session timeline','График тренировки','Cronología de la sesión'],powerSpread:['Power standard deviation','Разброс мощности','Desviación de la potencia'],pctPoints:['pp','п. п.','p. p.'],
    binStep:['{n}-minute intervals','Интервалы по {n} мин','Intervalos de {n} min'],histCoverage:['Valid timed strokes: {n} / {total}.','Удары с корректным временем: {n} / {total}.','Golpes con tiempo válido: {n} / {total}.']
  });
  Object.assign(words,{
    withSpinShort:['With spin','С вращением','Con efecto'],meanMax:['Mean / maximum','Среднее / максимум','Media / máximo'],
    decrease:['Decrease score','Уменьшить счёт','Reducir marcador'],increase:['Increase score','Увеличить счёт','Aumentar marcador'],tiebreak:['Tiebreak','Тай-брейк','Desempate'],
    copyPlayers:['Use previous set’s players','Перенести игроков из прошлого сета','Usar jugadores del set anterior'],swapPartners:['Swap doubles partners','Поменять партнёров местами','Intercambiar parejas de dobles'],
    restoreMenu:['Restore from backup','Восстановить из копии','Restaurar desde una copia'],exportJson:['Export journal JSON','Экспортировать дневник JSON','Exportar diario JSON'],
    restoreGuide:['Choose the journal backup or supported activity archive you want to restore. Existing annotations are kept on matching sessions.','Выберите копию дневника или поддерживаемый архив тренировок. Аннотации совпавших тренировок сохранятся.','Elige la copia del diario o el archivo de actividades compatible que deseas restaurar. Se conservan las anotaciones de las sesiones coincidentes.']
  });
  Object.assign(words,{
    journalSource:['Journal backup (JSON or SQLite)','Копия дневника (JSON или SQLite)','Copia del diario (JSON o SQLite)'],
    readingSqlite:['Reading and checking the selected SQLite archive…','Чтение и проверка выбранного архива SQLite…','Leyendo y comprobando el archivo SQLite seleccionado…'],
    errSqlite:['The SQLite archive is incomplete or damaged. Choose a complete exported database and try again.','Архив SQLite неполон или повреждён. Выберите полную экспортированную базу и повторите.','El archivo SQLite está incompleto o dañado. Elige una base exportada completa y vuelve a intentarlo.'],
    errSqliteFormat:['This database does not contain the selected type of journal or POP activities. Choose the corresponding restore option and original SQLite file.','В базе нет данных выбранного типа дневника или тренировок POP. Выберите подходящий пункт восстановления и исходный файл SQLite.','Esta base de datos no contiene el tipo de diario o actividades POP seleccionado. Elige la opción de restauración correspondiente y el archivo SQLite original.']
  });
  Object.assign(words,{
    uncheckedSources:['Retained recordings with a missing checksum trailer: {n}.','Сохранено записей без завершающей контрольной суммы: {n}.','Grabaciones conservadas sin suma de verificación final: {n}.'],
    synthetic:['Synthetic example','Модельный пример','Ejemplo sintético'],exploreExample:['Explore a sample session','Посмотреть пример тренировки','Ver una sesión de ejemplo'],switchExample:['Switch example device','Сменить устройство примера','Cambiar dispositivo del ejemplo'],
    deleteSession:['Delete session','Удалить тренировку','Eliminar sesión']
  });
  Object.assign(words,{forePower:['Highest forehand power','Макс. мощность форхенда','Potencia máxima de derecha'],backPower:['Highest backhand power','Макс. мощность бэкхенда','Potencia máxima de revés']});
  words.rallyGuide=['Adjacent strokes with gaps of 0–5 seconds can form a rally. A backward clock, new serve, marker, unknown record or longer gap breaks it.',
    'Соседние удары с интервалами от 0 до 5 секунд могут образовать розыгрыш. Обратный ход времени, новая подача, метка, неизвестная запись или больший разрыв прерывают его.',
    'Los golpes consecutivos con intervalos de 0 a 5 segundos pueden formar un intercambio. Un retroceso del reloj, nuevo saque, marcador, registro desconocido o intervalo mayor lo interrumpe.'];
  words.shareGuide=['Impact shares use all selected shots, including shots with an unknown zone. Spin shares use every stroke in the selected group, including unknown spin. The count beneath each breakdown identifies its denominator.',
    'Доли попаданий считаются от всех выбранных ударов, включая удары с неизвестной зоной. Доли вращения учитывают все удары выбранной группы, включая неизвестное вращение. Число под каждой разбивкой указывает знаменатель.',
    'Los porcentajes de impacto usan todos los golpes seleccionados, incluidos los de zona desconocida. Los porcentajes de efecto usan todos los golpes seleccionados, incluido el efecto desconocido. Cada desglose indica el denominador.'];
  words.zoneHint=['The racket is viewed from the player’s side.','Ракетка показана со стороны игрока.','La raqueta se muestra desde el lado del jugador.'];
  words.errFormat=['This JSON format is unsupported. Choose a Tennis Trace backup or an earlier supported racket-journal export.','Этот формат JSON не поддерживается. Выберите копию Tennis Trace или поддерживаемый прежний экспорт racket-journal.','Este formato JSON no es compatible. Elige una copia de Tennis Trace o una exportación anterior compatible de racket-journal.'];
  words.errPrevious=['The previous browser journal could not be adopted. Its source is preserved. Reopen this page to retry, or restore an exported backup from Data.','Не удалось перенести прежний дневник браузера. Исходные данные сохранены. Откройте страницу снова или восстановите экспортированную копию в разделе данных.','No se pudo incorporar el diario anterior del navegador. Se conserva el origen. Vuelve a abrir la página o restaura una copia exportada desde Datos.'];
  Object.assign(words,{
    inStringsCenter:['In the center','В центр струн','En el centro del cordaje'],ofTotalHits:['{hits} of {total}','{hits} из {total}','{hits} de {total}'],
    handleLeft:['Handle to the left.','Ручка слева.','Mango a la izquierda.'],handleRight:['Handle to the right.','Ручка справа.','Mango a la derecha.'],
    unknownZones:['Shots with an unknown impact zone — {n}','Ударов с неизвестной зоной — {n}','Golpes con zona de impacto desconocida — {n}'],
    impactShareGuide:['Impact percentages use all selected PLAY shots, including shots with an unknown zone.','Доли попаданий считаются от всех выбранных ударов PLAY, включая удары с неизвестной зоной.','Los porcentajes de impacto incluyen todos los golpes PLAY seleccionados, también los de zona desconocida.']
  });
  Object.assign(words,{
    spinAndSpeed:['Spin and speed','Вращение и скорость','Efecto y velocidad'],
    playPowerScale:['PLAY power, %','Мощность PLAY, %','Potencia PLAY, %'],
    spinScale:['Spin, 0–100','Вращение, 0–100','Efecto, 0–100'],
    serveBall:['Serve ball speed','Скорость мяча на подаче','Velocidad de bola en el saque'],
    recordedSpeed:['Recorded speed','Зарегистрированная скорость','Velocidad registrada'],
    storedMotionReadings:['Readings from stored motions','Замеры сохранённых движений','Mediciones de los movimientos guardados'],
    storedRacketSpeed:['Racket speed in stored motions','Скорость ракетки в сохранённых движениях','Velocidad de raqueta en los movimientos guardados'],
    storedRacketMean:['Mean racket speed in stored motions','Средняя скорость ракетки в сохранённых движениях','Velocidad media de raqueta en los movimientos guardados'],
    popSpeedCoverage:['Speed readings · {n} / {total} shots','Замеры скорости · {n} / {total} ударов','Mediciones de velocidad · {n} / {total} golpes'],
    popStoredSpeedCoverage:['Speed readings · {n} / {total} stored motions','Замеры скорости · {n} / {total} сохранённых движений','Mediciones de velocidad · {n} / {total} movimientos guardados'],
    pairMeaning:['Each pair shows the mean and maximum.','Пара чисел — среднее / максимум.','Cada par indica la media y el máximo.'],
    strokeLanes:['Shot lanes','Дорожки ударов','Carriles de golpes'],detailedReadings:['Detailed readings','Подробные замеры','Mediciones detalladas'],
    readingCoverage:['Coverage shows the measured shots out of the selected shots eligible for that reading.','В колонке замеров указано, для скольких подходящих ударов есть показание.','La cobertura indica cuántos golpes seleccionados aptos cuentan con esa medición.'],
    servePair:['First and second serves','Первая и вторая подача','Primer y segundo saque'],firstServe:['First serve','Первая подача','Primer saque'],secondServe:['Second serve','Вторая подача','Segundo saque'],
    inspect:['Inspect','Разбор','Detalle'],serveShortGuide:['Serve order is estimated from the interval between consecutive shots.','Номер подачи оценён по интервалу между ударами.','El orden del saque se estima por el intervalo entre golpes consecutivos.'],
    sessionRhythm:['Session rhythm','Ритм тренировки','Ritmo de la sesión'],bestSeries:['Longest series','Лучшая серия','Mejor serie'],
    tempo:['Pace, shots/min','Темп, уд/мин','Ritmo, golpes/min'],sessionReview:['Session analysis','Разбор тренировки','Análisis de la sesión'],
    sessionData:['Session details','Данные тренировки','Datos de la sesión']
  });
  Object.assign(words,{
    share:['Share','Доля','Proporción'],fullRecording:['Full recording','Вся запись','Grabación completa'],recordDuration:['Recording duration','Длительность записи','Duración de la grabación'],
    sourceRecords:['Source records','Записи источника','Registros de origen'],sourceLocalStamp:['Original device date','Исходная дата устройства','Fecha original del dispositivo'],
    archiveChecksum:['Verified using the checksum of the original multi-session file.','Запись проверена по общей контрольной сумме файла с несколькими тренировками.','Registro verificado con la suma de comprobación del archivo original de varias sesiones.'],
    checksumMissing:['The last source record had no checksum trailer.','В конце последнего файла отсутствовала контрольная сумма.','El último archivo de origen carecía de la suma de comprobación final.'],
    export:['Save journal backup','Сохранить резервную копию','Guardar copia del diario'],restoreMenu:['Restore from backup','Восстановить из резервной копии','Restaurar una copia'],
    diagnostics:['Diagnostics','Диагностика','Diagnóstico'],about:['About Tennis Trace','О программе','Acerca de Tennis Trace']
  });
  Object.assign(words,{
    firstSessionTitle:['Your first session','Ваша первая тренировка','Tu primera sesión'],
    firstSessionHelp:['Import a recording from your racket or wristband to start your journal.','Импортируйте запись с ракетки или браслета, чтобы начать дневник.','Importa una grabación de tu raqueta o pulsera para empezar tu diario.'],
    connectDevice:['Connect a device','Подключить устройство','Conectar dispositivo'],maxServeShort:['Peak serve ball speed','Пиковая скорость мяча на подаче','Velocidad máxima de bola en el saque']
  });
  Object.assign(words,{
    diagYes:['Yes','Да','Sí'],diagNo:['No','Нет','No'],appRelease:['Version {version}','Версия {version}','Versión {version}'],appBuildNumber:['build {code}','сборка {code}','compilación {code}'],journalVersion:['App version','Версия приложения','Versión de la aplicación'],releaseBuild:['App build','Сборка приложения','Compilación'],
    system:['System','Система','Sistema'],systemBuild:['System build','Сборка системы','Compilación del sistema'],phoneModel:['Phone model','Модель телефона','Modelo del teléfono'],
    secureContext:['Secure context','Безопасный контекст','Contexto seguro'],localTime:['Local time','Местное время','Hora local'],
    appAndDevice:['App and device','Приложение и устройство','Aplicación y dispositivo'],available:['Available','Доступен','Disponible'],enabled:['Enabled','Включён','Activado'],
    permission:['Permission granted','Разрешение получено','Permiso concedido'],connectionStage:['Connection stage','Этап подключения','Etapa de conexión'],lastAttempt:['Last attempt','Последняя попытка','Último intento'],
    lastConnection:['Last successful connection','Последнее успешное подключение','Última conexión correcta'],bluetoothTitle:['Bluetooth','Bluetooth','Bluetooth'],
    usbPresent:['USB detected','USB обнаружен','USB detectado'],usbAccessories:['Accessories','Аксессуары','Accesorios'],usbDevices:['USB devices','USB-устройства','Dispositivos USB'],
    phaseIdle:['Idle','Ожидание','En espera'],phasePermission:['Waiting for permission','Ожидание разрешения','Esperando permiso'],phaseEnable:['Enabling Bluetooth','Включение Bluetooth','Activando Bluetooth'],
    phaseSelect:['Choosing a device','Выбор устройства','Seleccionando dispositivo'],phaseConnecting:['Connecting','Подключение','Conectando'],phaseServices:['Discovering services','Поиск служб','Descubriendo servicios'],
    phaseConnected:['Connected','Подключено','Conectado'],refreshData:['Refresh','Обновить','Actualizar'],racketSpeedLabel:['Racket speed','Скорость ракетки','Velocidad de la raqueta'],
    strokesBySpin:['Shots by spin','Удары по вращению','Golpes por efecto']
  });
  Object.assign(words,{
    diagCopyPreview:['Text to copy','Текст для копирования','Texto que se copiará'],
    diagReadFailed:['Diagnostics could not be read. Use Refresh to try again.','Не удалось получить диагностику. Нажмите «Обновить», чтобы попробовать снова.','No se pudo leer el diagnóstico. Pulsa Actualizar para volver a intentarlo.'],
    diagNoHistory:['No sensor activity has been recorded.','Данных об обращениях к датчикам пока нет.','Aún no se ha registrado actividad de los sensores.'],
    diagCheckingClock:['Checking the clock','Сверка часов','Comprobación del reloj'],diagIncomplete:['Transfer incomplete','Обмен не завершён','Transferencia incompleta'],
    diagNoCounts:['Recording counts unavailable','Количество записей неизвестно','No se conoce el número de grabaciones'],
    diagLastTransfer:['Last workout transfer','Последний обмен тренировками','Última transferencia de entrenamientos'],diagEmpty:['No recordings on the sensor','На датчике нет записей','No hay grabaciones en el sensor'],
    diagDone:['Completed','Завершено','Completado'],diagDisconnected:['Disconnected','Соединение прервано','Se perdió la conexión'],
    diagCancelled:['Cancelled','Отменено','Cancelado'],diagTimeout:['Timed out','Истекло время ожидания','Se agotó el tiempo de espera'],
    diagPermission:['Permission denied','Доступ запрещён','Permiso denegado'],diagUnverified:['Verification failed','Проверка не пройдена','Falló la verificación'],diagProtocolStatus:['Protocol status','Состояние протокола','Estado del protocolo'],
    diagReceived:['Recordings received','Получено записей','Grabaciones recibidas'],diagSaved:['Recordings saved','Сохранено записей','Grabaciones guardadas'],diagRemoved:['Removed from sensor','Удалено с датчика','Eliminadas del sensor'],
    diagRetained:['Left on sensor','Оставлено на датчике','Conservadas en el sensor'],diagPartial:['Incomplete recordings','Неполные записи','Grabaciones incompletas'],
    protocolError:['Last protocol error','Последняя ошибка протокола','Último error de protocolo'],protocolStop:['Last protocol stop','Последнее завершение протокола','Última parada del protocolo'],
    clockVerified:['Clock verified','Часы проверены','Reloj verificado'],clockCheckTime:['Time of check','Время сверки','Momento de la comprobación'],
    sensorTime:['Sensor time','Время датчика','Hora del sensor'],clockOffset:['Clock offset, s','Расхождение часов, с','Desfase del reloj, s'],clockAdjusted:['Clock adjusted','Часы скорректированы','Reloj ajustado'],
    clockStatus:['Clock status','Состояние часов','Estado del reloj']
  });
  Object.assign(words,{
    powerMark:['The colored bar shows mean power. The white mark shows the maximum.','Цветная полоса показывает среднюю мощность, белая отметка — максимум.','La barra de color indica la potencia media y la marca blanca el máximo.'],
    measurementTable:['Measurement table','Таблица замеров','Tabla de mediciones'],shotList:['Shot list','Список ударов','Lista de golpes'],
    setResults:['Set results','Результаты по сетам','Resultados por set'],usb:['USB','USB','USB'],
    swipeScore:['Swipe a score up to add one game or down to subtract one.','Свайпните по счёту вверх, чтобы добавить гейм, или вниз, чтобы вычесть.','Desliza un marcador hacia arriba para sumar un juego o hacia abajo para restarlo.']
  });
  Object.assign(words,{
    motionCoverage:['Recorded motions: {n} of {total} shots.','В последовательности {n} из {total} ударов.','Movimientos registrados: {n} de {total} golpes.'],
    motionReadings:['Motion readings','Замеры движений','Mediciones de movimientos']
  });
  Object.assign(words,{
    signedEffect:['Signed spin reading','Показатель вращения со знаком','Medida de efecto con signo'],
    shareGuide:['Spin shares use all selected shots, including unknown spin. Impact maps include every selected shot, even when its zone is unknown.','Доля вращения рассчитана от всех выбранных ударов, включая удары с неизвестным вращением. На карте попаданий учитываются все выбранные удары, включая удары с неизвестной зоной.','La proporción de efecto usa todos los golpes seleccionados, incluidos los de efecto desconocido. El mapa de impactos incluye todos los golpes seleccionados, también los de zona desconocida.'],
    recordsHelp:['Personal bests use dated sessions for the selected device. Open a date to inspect the workout.','Личные рекорды рассчитаны по датированным тренировкам выбранного устройства. Нажмите на дату, чтобы открыть тренировку.','Los récords personales usan las sesiones con fecha del dispositivo seleccionado. Toca una fecha para abrir la sesión.']
  });
  Object.assign(words,{
    export:['Save journal backup','Сохранить копию журнала','Guardar copia del diario'],journalCopy:['Tennis Trace backup','Копия журнала Tennis Trace','Copia del diario Tennis Trace'],
    journalCopyHelp:['Choose a SQLite or JSON backup. Its sessions are merged with your saved journal.','Выберите копию в формате SQLite или JSON. Тренировки из неё объединятся с сохранёнными в журнале.','Elige una copia SQLite o JSON. Sus sesiones se combinarán con las guardadas en el diario.'],
    popArchiveHelp:['Choose a PLAYPOP_DB activity database from the original Babolat POP Android app.','Выберите базу тренировок PLAYPOP_DB из прежнего приложения Babolat POP для Android.','Elige la base de actividad PLAYPOP_DB de la aplicación Babolat POP para Android.'],
    saveSqliteHelp:['Save the journal as a SQLite database','Сохранить журнал в формате SQLite','Guardar el diario como base de datos SQLite'],
    saveJsonHelp:['Download a JSON journal backup','Скачать копию журнала в формате JSON','Descargar una copia JSON del diario'],
    journalOrPop:['Journal / POP','Журнал / POP','Diario / POP']
  });
  words.activityMedian=['Median of the previous five sessions','Медиана пяти предыдущих тренировок','Mediana de las cinco sesiones anteriores'];
  words.activityChange=['Difference from the median','Разница с медианой','Diferencia respecto a la mediana'];
  words.spinClassified=['Spin style recorded for {n} of {total} shots','Тип вращения известен для {n} из {total} ударов','Efecto clasificado en {n} de {total} golpes'];
  words.partialSpinTotals=['A complete spin breakdown is unavailable for this selection.','Полной разбивки по вращению для этой группы нет.','No hay un desglose completo de efectos para esta selección.'];
  words.partialTypeTotals=['Shot totals by type are unavailable for this session.','Для этой тренировки нет итоговых счётчиков по типам ударов.','No hay totales por tipo de golpe para esta sesión.'];
  words.motionCountOnly=['Recorded individual motions · {n}','Сохранено отдельных движений · {n}','Movimientos individuales registrados · {n}'];
  words.knownSpinShare=['Share among shots classified as topspin, slice or flat','Доля среди топспинов, слайсов и плоских ударов','Proporción entre los golpes liftados, cortados y planos'];
  words.topspinShare=['Topspin share','Доля топспинов','Proporción de liftados'];words.flatShare=['Flat share','Доля плоских ударов','Proporción de golpes planos'];words.sliceShare=['Slice share','Доля слайсов','Proporción de cortados'];
  words.shotCountLabel=['Shot count','Число ударов','Número de golpes'];
  KINDS.push('dropShot');TABS.push('details');

  var personalLanguage=null;
  function draw() {
    var focus=document.activeElement,focusId=focus&&focus.id,loc=route(),view=clear(document.getElementById('view'));
    var screen=loc.page==='sync'?[state.device,state.method].join('/'):'';
    if(screen!==syncScreen){syncScreen=screen;syncGeneration++;}
    if(transportHost && (loc.page!=='sync'||state.method!=='bluetooth'||!state.device||transportKey!==state.device+' '+prefs.language)){
      var radio=window.TennisTraceTransport;if(radio&&typeof radio.unmount==='function')radio.unmount(transportHost);transportHost=null;transportKey='';
    }
    if(loc.example){if(!personalLanguage)personalLanguage=prefs.language;if(loc.exampleLang)prefs.language=loc.exampleLang;}else if(personalLanguage){prefs.language=personalLanguage;personalLanguage=null;}
    document.documentElement.lang=prefs.language; document.title=(loc.id?t('detail'):t(loc.page))+' · Tennis Trace';
    document.getElementById('skip').textContent=t('skip');
    document.body.classList.toggle('native-app',nativeStore);document.body.classList.toggle('viewing-report',!!loc.id);
    var nativeNav=nativeStore&&typeof window.TennisJournal.showSection==='function';
    document.body.classList.toggle('has-native-navigation',nativeNav);
    if(nativeNav)window.TennisJournal.showSection(loc.page,prefs.language,location.hash);
    var topControls=clear(document.getElementById('header-controls'));
    var langs=select([['en','English'],['ru','Русский'],['es','Español']],prefs.language,function(v){setPref('language',v);});
    langs.className='header-language';langs.id='header-language';langs.setAttribute('aria-label',t('language'));add(topControls,langs);
    var nav=clear(document.getElementById('navigation'));nav.setAttribute('aria-label',t('nav'));
    ['sessions','sync','trends','data'].forEach(function(k){var a=link(t(k),'#'+k,'nav-item',k);if(k===loc.page)a.setAttribute('aria-current','page');add(nav,a);});
    var about=document.getElementById('about');if(loc.about)about.open=true;else if(loc.page!=='data'||about.hidden)about.open=false;about.hidden=loc.page!=='data';
    document.getElementById('about-title').textContent=t('about');var notice=document.getElementById('about-notice');notice.textContent=t('aboutNotice');notice.lang=prefs.language;
    document.getElementById('project-link').textContent=t('project');
    if(!state.ready && loc.page!=='data'&&!loc.example){
      add(view,head(t(loc.page)),state.loadError?empty(t('loadError'),describe(state.loadError),button(t('retry'),function(){refresh();},'btn primary','sync')):h('p','soft',t('loading')));
    }else if(loc.id)reportPage(view,loc.example||state.rows.find(function(r){return r.id===loc.id;}),loc);
    else ({sessions:sessionsPage,sync:syncPage,trends:trendsPage,data:dataPage}[loc.page])(view);
    if(choices)choices.prepare(document.body);
    updateSyncNavigation();
    if(focusId && !dialogActive && !document.contains(focus)){var target=document.getElementById(focusId);if(target)target.focus({preventScroll:true});}
  }
  Object.assign(words,{
    previousStrokeType:['Previous stroke type','Предыдущий тип удара','Tipo de golpe anterior'],
    nextStrokeType:['Next stroke type','Следующий тип удара','Tipo de golpe siguiente'],
    previousPeriod:['Previous period','Предыдущий период','Período anterior'],nextPeriod:['Next period','Следующий период','Período siguiente'],
    volleyForehand:['Forehand volley','Форхенд с лёта','Volea de derecha'],volleyBackhand:['Backhand volley','Бэкхенд с лёта','Volea de revés'],
    dropShotForehand:['Forehand drop shot','Укороченный форхенд','Dejada de derecha'],dropShotBackhand:['Backhand drop shot','Укороченный бэкхенд','Dejada de revés'],
    scoreUnit:['pts','очк.','pts.'],sessionCourse:['During the session','По ходу тренировки','Durante la sesión'],
    readMetrics:['How to read these metrics','Как читать показатели','Cómo interpretar las métricas'],noSpinForGroup:['No spin readings for this shot type.','Для этого типа удара нет записей с вращением.','No hay lecturas de efecto para este tipo de golpe.'],
    popActivityScore:['POP activity score','Счёт активности POP','Puntuación de actividad POP'],piqScoreShort:['Average PIQ · out of 10,000','Средний PIQ · из 10 000','PIQ medio · de 10.000'],
    componentSpeed:['Speed','Скорость','Velocidad'],componentSpin:['Spin','Вращение','Efecto'],componentStyle:['Style','Стиль','Estilo'],
    longestRallyShort:['Best rally','Лучший розыгрыш','Mejor intercambio'],seriesTotal:['Total time in rallies','Суммарное время в сериях','Tiempo total en rachas'],averagePace:['Average stroke rate','Средняя частота ударов','Frecuencia media de golpes'],rateUnit:['shots/min','ударов/мин','golpes/min'],
    rallyWindows:['Adjacent hits with gaps up to 5 seconds','Ваши удары с паузами до 5 с','Golpes consecutivos con pausas de hasta 5 s'],seriesExplanation:['The percentage uses the full recording time.','Процент рассчитан от всей длительности записи.','El porcentaje usa la duración completa de la grabación.'],
    paceExplanation:['{shots} in {duration}, including breaks.','{shots} за {duration}, включая паузы.','{shots} en {duration}, incluidas las pausas.'],popScoreExplanation:['Activity value recorded by the wristband for this session.','Показатель объёма игры, записанный браслетом за тренировку.','Valor de actividad registrado por la pulsera durante la sesión.'],
    effectiveExplanation:['Time the wristband counted as active play.','Время, которое браслет отнёс к активной игре.','Tiempo que la pulsera clasificó como juego activo.'],popRallyExplanation:['Your strokes in the longest rally recorded by the wristband.','Число ваших ударов в самой длинной серии, записанной браслетом.','Tus golpes en el intercambio más largo registrado por la pulsera.'],
    popSpeedExplanation:['The wristband estimates racket speed from wrist motion.','Браслет оценивает скорость ракетки по движению запястья.','La pulsera estima la velocidad de la raqueta a partir del movimiento de la muñeca.'],
    piqComponentsScale:['Each component is scored on a scale up to 3,333 points.','Каждый компонент оценивается по шкале до 3 333 очков.','Cada componente se puntúa hasta 3.333 puntos.'],
    laneRange:['Selected shot','Выбранный удар','Golpe seleccionado'],laneWindow:['Shot range','Диапазон ударов','Intervalo de golpes']
  });
  var lastRoute=route(),reportOrigin='#sessions',hasReportEntry=false,historyPlace=null;
  function resumeHistory(place) {
    var rows=Array.from(document.querySelectorAll('#view a.open-session'));
    var target=rows.find(function(a){return a.getAttribute('href')===place.href;})||rows[Math.min(place.index,rows.length-1)];
    if(!target)return false;
    target.focus({preventScroll:true});
    window.scrollTo(0,window.scrollY+target.getBoundingClientRect().top-place.top);
    return true;
  }
  function routeChanged(){
    if(lastRoute.page==='sync'&&transferBusy()&&route().page!=='sync'){
      history.replaceState(null,'','#sync');return;
    }
    if(choices)choices.leave();
    if(location.hash==='#main'){document.getElementById('main').focus();return;}
    if(dialogActive)closeDialog(true);var next=route(),same=next.id&&next.id===lastRoute.id;
    if(state.syncReceipt&&next.id!==state.syncReceipt.id)state.syncReceipt=null;
    if(next.id&&!lastRoute.id){
      reportOrigin='#'+lastRoute.page;hasReportEntry=true;
      if(reportOrigin!=='#sessions'||!historyPlace||historyPlace.href!==reportLink(next.id))historyPlace=null;
    }
    var returning=!next.id&&next.page==='sessions'&&lastRoute.id&&reportOrigin==='#sessions'&&historyPlace;
    if(!next.id)hasReportEntry=false;
    if(!next.shot)state.openShotHash='';
    draw();
    if(!same){
      if(!returning||!resumeHistory(returning)){window.scrollTo(0,0);var heading=document.querySelector('#view h1');if(heading&&!dialogActive)heading.focus({preventScroll:true});}
    }
    else if(next.tab!==lastRoute.tab){var tab=document.getElementById('tab-'+next.tab);if(tab)tab.scrollIntoView({block:'nearest',inline:'nearest'});}
    if(!next.id)historyPlace=null;
    if(next.about)document.getElementById('about').scrollIntoView({block:'start'});lastRoute=next;
  }
  function replaceRoute(hash){
    if(hash===location.hash)return;
    var hist=window.history;
    if(hist&&typeof hist.replaceState==='function'){
      try{var data=Object.assign({},hist.state||{});delete data.tennisDialog;delete data.tennisChoice;hist.replaceState(data,'',hash);routeChanged();return;}catch(_){}
    }
    location.hash=hash;
  }
  function leaveReport(){
    if(hasReportEntry&&window.history&&typeof window.history.back==='function'){window.history.back();return;}
    replaceRoute(reportOrigin);
  }
  window.addEventListener('hashchange',routeChanged);
  window.addEventListener('popstate',function(event){
    if(choices)choices.pop(event.state);
    var token=event.state&&event.state.tennisDialog;
    if(pendingDialogPop!==null){
      var pending=pendingDialogPop;pendingDialogPop=null;
      if(dialogActive&&dialogActive.token===pending)dialogActive.token=markDialogHistory();
      return;
    }
    if(dialogActive&&dialogActive.token!==token)dialogActive.dismiss();
    else if(!dialogActive&&token){
      var data=Object.assign({},event.state);delete data.tennisDialog;window.history.replaceState(data,'');
    }
  });
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button>0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!e.target.closest)return;
    var a=e.target.closest('a[href]');if(!a)return;
    var hash=a.getAttribute('href')||'',loc=route();
    if(!loc.id&&loc.page==='sessions'&&a.classList.contains('open-session')){
      historyPlace={href:hash,top:a.getBoundingClientRect().top,index:Array.prototype.indexOf.call(document.querySelectorAll('#view a.open-session'),a)};
    }
    if(a.classList.contains('back-round')&&loc.id){e.preventDefault();leaveReport();return;}
    if(!loc.id||hash.indexOf('#session/')!==0&&hash.indexOf('#example/')!==0)return;
    var base=loc.example?'#example/'+loc.exampleKey:'#session/'+encodeURIComponent(loc.id),nextBase=hash.split('?')[0];
    if(nextBase!==base&&nextBase.indexOf(base+'/')!==0)return;
    var isTab=nextBase.slice(base.length).split('/').filter(Boolean).length<2;
    if(isTab||dialogActive){e.preventDefault();if(dialogActive)closeDialog(true);replaceRoute(hash);}
  });
  window.TennisTraceOpenSection=function(page){
    if(['sessions','sync','trends','data'].indexOf(page)<0)return false;
    if(route().page==='sync'&&transferBusy())return true;
    if(choices&&choices.close(function(){window.TennisTraceOpenSection(page);}))return true;
    if(dialogActive)dialogActive.dismiss();
    if(location.hash==='#'+page)draw();else location.hash='#'+page;
    return true;
  };
  window.TennisTraceBack=function(){
    if(route().page==='sync'&&transferBusy())return true;
    if(choices&&choices.close())return true;
    if(dialogActive){dialogActive.dismiss();return true;}
    var loc=route();
    if(loc.id){leaveReport();return true;}
    if(loc.page==='sync'&&typeof window.TennisTraceSyncBack==='function'&&window.TennisTraceSyncBack())return true;
    if(loc.page==='sessions'&&state.selecting){state.selecting=false;state.selection.clear();draw();return true;}
    if(loc.page==='sessions'&&state.dateOpen){state.dateOpen=false;draw();return true;}
    var about=document.getElementById('about');if(loc.page==='data'&&about.open){about.open=false;if(loc.about)replaceRoute('#data');return true;}
    return false;
  };
  window.addEventListener('focus',function(){if(!state.busy)refresh();});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&!state.busy)refresh().then(refreshGrantedFolder);});
  function closeRestoreChooser(){
    if(dialogActive&&document.querySelector('#modal-root .restore-choices'))closeDialog();
  }
  window.addEventListener('journal-restore-start',function(){closeRestoreChooser();notify(t('nativeRestoring'));});
  window.addEventListener('journal-change',function(e){
    refresh();
    var outcome=e.detail;
    if(outcome&&outcome.restore&&natural(outcome.added)&&natural(outcome.merged)){
      closeRestoreChooser();
      notify(restoredSummary(outcome));
    }
  });
  window.addEventListener('journal-restore-error',function(){closeRestoreChooser();notify(t('nativeRestoreFailed'),true);});
  window.addEventListener('tennis-journal-updated',function(){refresh();});
  window.addEventListener('tennis-trace-radio-busy',function(){radioBusy=true;updateSyncNavigation();});
  window.addEventListener('tennis-trace-radio-idle',function(){radioBusy=false;updateSyncNavigation();refresh().then(function(){if(route().page==='sync' && state.device==='POP')drawChallenge();});});
  window.addEventListener('journal-export',function(e){
    var outcome=e.detail||{};
    var label=outcome.ok?'nativeSaved':outcome.cancelled?'nativeCancelled':'nativeExportFailed';
    notify(t(label),label==='nativeExportFailed');
  });
  window.addEventListener('tennis-trace-transport-ready',function(){if(radioBusy)return;transportHost=null;transportKey='';draw();});
  window.TennisTraceRefresh=function(){return refresh();};
  window.TennisTraceChallenge={saveResult:saveChallenge};
  document.getElementById('skip').addEventListener('click',function(e){e.preventDefault();document.getElementById('main').focus();});
  draw();refresh();
  if(!nativeStore && typeof window.showDirectoryPicker==='function')handleStore('readonly',function(s){return s.get('play-folder');}).then(function(handle){if(handle){savedDirectory=handle;if(route().page==='sync'){draw();refreshGrantedFolder();}}}).catch(function(){});
})();
