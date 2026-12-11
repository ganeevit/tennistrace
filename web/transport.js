(function (root) {
  'use strict';

  const radio = root.TennisTraceRadio;
  const protocols = new Map();
  const mounts = new WeakMap();
  const memory = new Map();
  let active = null;
  const messages = {
    en: {
      sync: 'Import workouts', clock: 'Read sensor clock', adjustClock: 'Check and correct clock', challenge: 'Start live challenge', cancel: 'Cancel',
      select: 'Choose your sensor', work: 'Connected', idle: 'Ready to connect', done: 'Complete', copied: 'Copied', copy: 'Copy diagnostics',
      unavailable: 'This transport is unavailable here.', busy: 'Another sensor operation is running.', cancelled: 'Operation cancelled.',
      permission: 'Bluetooth permission was denied.', timeout: 'The sensor did not respond in time.', disconnected: 'The sensor disconnected.',
      protocol: 'The sensor response did not match the supported format.', connection: 'Connection failed. Check the sensor and try again.',
      overflow: 'The sensor sent more data than this transfer can hold.', storage: 'A durable journal save could not be confirmed.',
      verification: 'The sensor did not confirm the requested operation.', recovery: 'Check the wristband before playing. It did not confirm that recording resumed.',
      records: 'Workouts received', offset: 'Clock difference', corrected: 'Clock corrected', seconds: 's', lastAttempt: 'Last connection attempt', lastSuccess: 'Last successful connection',
      challengeKind: 'Stroke', forehand: 'Forehand', backhand: 'Backhand', serve: 'Serve', target: 'Target', hits: 'Hits', scores: 'Movement scores',
      measured: 'Measured strokes', average: 'Average movement score', difference: 'Average difference', sessionScore: 'Session movement score', share: 'Copy result code', compare: 'Compare result', code: 'Paste result code', invalid: 'Invalid result code.',
      previous: 'Saved challenge', other: 'Comparison', unknown: 'Unavailable',
      serial: 'Bluetooth Classic via Web Serial', ble: 'Bluetooth Low Energy via Web Bluetooth', native: 'Android Bluetooth'
    },
    ru: {
      sync: 'Импортировать тренировки', clock: 'Прочитать часы датчика', adjustClock: 'Проверить и скорректировать часы', challenge: 'Начать испытание', cancel: 'Отмена',
      select: 'Выберите свой датчик', work: 'Соединение установлено', idle: 'Готово к подключению', done: 'Готово', copied: 'Скопировано', copy: 'Скопировать диагностику',
      unavailable: 'Этот способ подключения здесь недоступен.', busy: 'Уже идёт операция с датчиком.', cancelled: 'Операция отменена.',
      permission: 'Нет разрешения на Bluetooth.', timeout: 'Время ожидания ответа датчика истекло.', disconnected: 'Связь с датчиком прервана.',
      protocol: 'Ответ датчика отличается от поддерживаемого формата.', connection: 'Не удалось подключиться. Проверьте датчик и повторите попытку.',
      overflow: 'Датчик передал слишком много данных для этой операции.', storage: 'Сохранение в дневнике не подтверждено.',
      verification: 'Датчик не подтвердил операцию.', recovery: 'Браслет не подтвердил возврат к записи. Проверьте его перед игрой.',
      records: 'Получено тренировок', offset: 'Расхождение часов', corrected: 'Часы скорректированы', seconds: 'с', lastAttempt: 'Последняя попытка подключения', lastSuccess: 'Последнее успешное подключение',
      challengeKind: 'Удар', forehand: 'Форхенд', backhand: 'Бэкхенд', serve: 'Подача', target: 'Цель', hits: 'Удары', scores: 'Оценки движения',
      measured: 'Ударов с оценкой', average: 'Средняя оценка движения', difference: 'Разница средних', sessionScore: 'Оценка движения за тренировку', share: 'Скопировать код результата', compare: 'Сравнить результат', code: 'Вставьте код результата', invalid: 'Неверный код результата.',
      previous: 'Сохранённое испытание', other: 'Сравнение', unknown: 'Нет данных',
      serial: 'Bluetooth Classic через Web Serial', ble: 'Bluetooth Low Energy через Web Bluetooth', native: 'Bluetooth Android'
    },
    es: {
      sync: 'Importar entrenamientos', clock: 'Leer el reloj del sensor', adjustClock: 'Comprobar y ajustar el reloj', challenge: 'Iniciar reto en directo', cancel: 'Cancelar',
      select: 'Selecciona tu sensor', work: 'Conectado', idle: 'Listo para conectar', done: 'Completado', copied: 'Copiado', copy: 'Copiar diagnóstico',
      unavailable: 'Este transporte no está disponible aquí.', busy: 'Ya hay una operación con un sensor.', cancelled: 'Operación cancelada.',
      permission: 'Se denegó el permiso de Bluetooth.', timeout: 'El sensor no respondió a tiempo.', disconnected: 'El sensor se desconectó.',
      protocol: 'La respuesta del sensor no coincide con el formato compatible.', connection: 'No se pudo conectar. Comprueba el sensor e inténtalo de nuevo.',
      overflow: 'El sensor envió más datos de los que admite esta transferencia.', storage: 'No se pudo confirmar el guardado en el diario.',
      verification: 'El sensor no confirmó la operación.', recovery: 'La pulsera no confirmó que se reanudara la grabación. Compruébala antes de jugar.',
      records: 'Entrenamientos recibidos', offset: 'Diferencia del reloj', corrected: 'Reloj ajustado', seconds: 's', lastAttempt: 'Último intento de conexión', lastSuccess: 'Última conexión correcta',
      challengeKind: 'Golpe', forehand: 'Derecha', backhand: 'Revés', serve: 'Saque', target: 'Objetivo', hits: 'Golpes', scores: 'Puntuaciones de movimiento',
      measured: 'Golpes medidos', average: 'Puntuación media de movimiento', difference: 'Diferencia de medias', sessionScore: 'Puntuación de movimiento de la sesión', share: 'Copiar código del resultado', compare: 'Comparar resultado', code: 'Pega el código del resultado', invalid: 'Código de resultado no válido.',
      previous: 'Reto guardado', other: 'Comparación', unknown: 'Sin datos',
      serial: 'Bluetooth Classic mediante Web Serial', ble: 'Bluetooth Low Energy mediante Web Bluetooth', native: 'Bluetooth de Android'
    }
  };

  const transferWords = {
    en: {
      liveRecording:'End the active live session on the wristband, then sync again.',
      refused:'The sensor declined the request. Reconnect and try again.', directoryChanged:'The sensor’s directory changed. Sync again to check its recordings.',
      removalUnconfirmed:'Removal was not confirmed. Sync again to check the sensor’s memory.',
      clockUnknown:'The clock could not be read. Check it again before playing.', clockUnverified:'Time sent. Check the sensor clock before playing.',
      shutdownUnconfirmed:'The sensor did not confirm the end of the connection.', firmware:'Firmware', battery:'Battery voltage', batteryLevel:'Battery level', freeMemory:'Free sensor memory',
      lastResult:'Last workout sync', workoutAttempt:'Last workout sync attempt', clockAttempt:'Last clock check attempt', previousSync:'Previous completed workout sync',
      newEntries:'Workouts added', alreadyStored:'Already in journal', previouslyDeleted:'Previously deleted', stored:'Confirmed in journal',
      emptyDirectory:'Sensor memory was empty', noNew:'No new workouts', notRead:'Workouts were not read', incomplete:'Workout sync incomplete',
      noCounts:'Workout totals unavailable', noFinish:'Completion was not recorded.', details:'Transfer details',
      playRemoved:'Files removed from racket', playRetained:'Files kept on racket', retainedSlots:'Directory entries kept on racket',
      popRemoved:'Recordings removed from wristband', popRetained:'Recordings kept on wristband', unknownRemovals:'Unconfirmed removals',
      playKept:'Files remain on the racket', popKept:'Recordings remain on the wristband',
      unverifiedDeleted:'Match to a previously deleted workout could not be verified', unverifiedCopies:'A complete journal copy could not be verified',
      popUnverifiedDeleted:'Previously deleted from the journal, with no full copy available to compare',
      protectedRecordings:'Different owner, ambiguous match or unconfirmed date', copyOnly:'This sync ran in read-only mode. The sensor kept its recordings.', keptUnspecified:'The receipt gives no reason for keeping these recordings.',
      idleRecordings:'Recordings without events', idleLocation:'These recordings contained no shots, flags or other events. They do not count as workouts.', receivedRecordings:'Recordings received', storedRecordings:'Recordings confirmed in journal',
      unserialized:'Slots without a recording', partialRecordings:'Incomplete workout recordings',
      partialHelp:'Some workouts were only partly received. Keep the sensor nearby and sync again.',
      unreadFiles:'Some entries on the racket could not be imported.', retrySync:'Keep the sensor close and sync again.',
      sensorClock:'Sensor clock', clockRead:'Sensor time read.', clockChecked:'The sensor clock matches the phone.', clockAdjusted:'Clock adjusted and checked.',
      clockNotChecked:'The time could not be confirmed. Check the clock again.', clockApart:'The clock differs by {n} s. Check it before playing.',
      clockCheck:'Last clock reading', deviceTime:'Time on sensor', readback:'The time sent to the sensor could not be confirmed by reading it back.'
    },
    ru: {
      liveRecording:'Завершите текущую запись в реальном времени на браслете и повторите синхронизацию.',
      refused:'Датчик отклонил запрос. Подключитесь снова и повторите попытку.', directoryChanged:'Каталог датчика изменился. Повторите синхронизацию, чтобы проверить записи.',
      removalUnconfirmed:'Удаление не подтверждено. Повторите синхронизацию, чтобы проверить память датчика.',
      clockUnknown:'Не удалось прочитать время. Сверьте часы перед игрой.', clockUnverified:'Время передано. Сверьте часы перед игрой.',
      shutdownUnconfirmed:'Датчик не подтвердил завершение соединения.', firmware:'Прошивка', battery:'Напряжение аккумулятора', batteryLevel:'Заряд аккумулятора', freeMemory:'Свободная память датчика',
      lastResult:'Последняя синхронизация тренировок', workoutAttempt:'Последняя попытка синхронизации', clockAttempt:'Последняя попытка сверить часы', previousSync:'Последняя успешная синхронизация тренировок',
      newEntries:'Добавлено тренировок', alreadyStored:'Уже в дневнике', previouslyDeleted:'Ранее удалено', stored:'Подтверждено в дневнике',
      emptyDirectory:'Память датчика пуста', noNew:'Новых тренировок нет', notRead:'Тренировки не прочитаны', incomplete:'Синхронизация не завершена',
      noCounts:'Количество тренировок неизвестно', noFinish:'Результат попытки не сохранился.', details:'Подробности переноса',
      playRemoved:'Удалено файлов с ракетки', playRetained:'Оставлено файлов на ракетке', retainedSlots:'Оставлено записей каталога ракетки',
      popRemoved:'Удалено записей с браслета', popRetained:'Оставлено записей на браслете', unknownRemovals:'Удаление не подтверждено',
      playKept:'На ракетке остались файлы', popKept:'На браслете остались записи',
      unverifiedDeleted:'Не удалось точно сопоставить с ранее удалённой тренировкой', unverifiedCopies:'Не подтверждена полная копия в дневнике',
      popUnverifiedDeleted:'Ранее удалено из дневника, полной копии для сверки нет',
      protectedRecordings:'Чужая запись, неоднозначное совпадение или неподтверждённая дата', copyOnly:'Этот обмен выполнялся без очистки. Исходные записи остаются на датчике.', keptUnspecified:'Причина сохранения этих записей на датчике не указана.',
      idleRecordings:'Записи без событий', idleLocation:'Ракетка включалась, но не записала ударов, флажков или других событий. Эти включения не входят в число тренировок.', receivedRecordings:'Получено записей', storedRecordings:'Подтверждено записей в дневнике',
      unserialized:'Ячейки без записанного файла', partialRecordings:'Неполных записей тренировок',
      partialHelp:'Часть данных тренировки не получена. Поднесите датчик ближе и повторите синхронизацию.',
      unreadFiles:'Некоторые записи на ракетке не удалось импортировать.', retrySync:'Поднесите датчик ближе и повторите синхронизацию.',
      sensorClock:'Часы датчика', clockRead:'Время датчика прочитано.', clockChecked:'Часы датчика совпадают с часами телефона.', clockAdjusted:'Время скорректировано и проверено.',
      clockNotChecked:'Не удалось подтвердить время. Повторите сверку часов.', clockApart:'Расхождение часов {n} с. Сверьте их перед игрой.',
      clockCheck:'Последняя проверка часов', deviceTime:'Время на датчике', readback:'Повторное чтение не подтвердило переданное время.'
    },
    es: {
      liveRecording:'Finaliza la sesión en directo que está activa en la pulsera y vuelve a sincronizar.',
      refused:'El sensor rechazó la solicitud. Vuelve a conectarlo e inténtalo de nuevo.', directoryChanged:'El directorio del sensor cambió. Sincroniza de nuevo para comprobar sus grabaciones.',
      removalUnconfirmed:'El borrado quedó sin confirmar. Sincroniza de nuevo para comprobar la memoria del sensor.',
      clockUnknown:'No se pudo leer la hora. Comprueba el reloj antes de jugar.', clockUnverified:'Hora enviada. Comprueba el reloj del sensor antes de jugar.',
      shutdownUnconfirmed:'El sensor no confirmó el fin de la conexión.', firmware:'Firmware', battery:'Voltaje de la batería', batteryLevel:'Carga de la batería', freeMemory:'Memoria libre del sensor',
      lastResult:'Última sincronización de entrenamientos', workoutAttempt:'Último intento de sincronización', clockAttempt:'Último intento de comprobar el reloj', previousSync:'Última sincronización completada de entrenamientos',
      newEntries:'Entrenamientos añadidos', alreadyStored:'Ya en el diario', previouslyDeleted:'Eliminados anteriormente', stored:'Confirmados en el diario',
      emptyDirectory:'La memoria del sensor estaba vacía', noNew:'No hay entrenamientos nuevos', notRead:'No se leyeron los entrenamientos', incomplete:'Sincronización incompleta',
      noCounts:'Se desconoce el número de entrenamientos', noFinish:'No se registró el resultado del intento.', details:'Detalles de la transferencia',
      playRemoved:'Archivos borrados de la raqueta', playRetained:'Archivos conservados en la raqueta', retainedSlots:'Entradas conservadas en el directorio de la raqueta',
      popRemoved:'Grabaciones borradas de la pulsera', popRetained:'Grabaciones conservadas en la pulsera', unknownRemovals:'Borrados sin confirmar',
      playKept:'Quedan archivos en la raqueta', popKept:'Quedan grabaciones en la pulsera',
      unverifiedDeleted:'No se pudo confirmar la coincidencia con una sesión eliminada', unverifiedCopies:'No se pudo verificar una copia completa en el diario',
      popUnverifiedDeleted:'La sesión se eliminó del diario y no queda una copia completa para compararla',
      protectedRecordings:'Otro propietario, coincidencia ambigua o fecha sin confirmar', copyOnly:'La sincronización se hizo sin borrar los originales del sensor.', keptUnspecified:'El informe no indica por qué se conservaron estas grabaciones.',
      idleRecordings:'Grabaciones sin eventos', idleLocation:'Estas grabaciones no contienen golpes, marcas ni otros eventos. No cuentan como entrenamientos.', receivedRecordings:'Grabaciones recibidas', storedRecordings:'Grabaciones confirmadas en el diario',
      unserialized:'Entradas sin un archivo grabado', partialRecordings:'Grabaciones de entrenamiento incompletas',
      partialHelp:'Solo se recibió parte de los datos. Acerca el sensor y vuelve a sincronizar.',
      unreadFiles:'No se pudieron importar algunas entradas de la raqueta.', retrySync:'Acerca el sensor y vuelve a sincronizar.',
      sensorClock:'Reloj del sensor', clockRead:'Se ha leído la hora del sensor.', clockChecked:'El reloj del sensor coincide con el del teléfono.', clockAdjusted:'Hora ajustada y comprobada.',
      clockNotChecked:'No se pudo confirmar la hora. Vuelve a comprobar el reloj.', clockApart:'El desfase es de {n} s. Comprueba el reloj antes de jugar.',
      clockCheck:'Última comprobación del reloj', deviceTime:'Hora del sensor', readback:'La lectura posterior no permitió confirmar la hora enviada al sensor.'
    }
  };

  const syncCopy = {
    en: {
      playConnect:'Connect your racket',popConnect:'Connect your wristband',history:'Previous workout sync',
      searching:'Looking for your sensor',connecting:'Connecting to your sensor',choosePlay:'Select your racket in the device list.',choosePop:'Select your wristband in the device list. It may appear as PIQ.',
      directory:'Reading the list of recordings',transfer:'Reading the recording',fileNumber:'Reading file {n} of {total}',recordNumber:'Reading recording {n} of {total}',
      filePosition:'File {n} of {total}',recordPosition:'Recording {n} of {total}',checkingRead:'Checking the received file',
      saving:'Saving and verifying the journal copy',checkingFile:'Checking the file before removal',reclaim:'Removing recordings already verified in the journal',confirmRemoval:'Checking that the file was removed',
      checkingClock:'Checking the sensor clock',readingClock:'Reading the sensor clock',pausing:'Pausing wristband recording',restoring:'Resuming wristband recording',closing:'Finishing the connection',
      stopping:'Stopping the current operation',savingChallenge:'Saving your challenge result',completeSync:'Workout sync complete',retry:'Try again',retryClock:'Retry clock check',retryLive:'Retry challenge',
      emptyFiles:'Files containing no data',emptyFileHint:'The racket returned an empty file. It was kept on the racket for another read.',playEmpty:'There are no recordings on the racket.',popEmpty:'There are no recordings on the wristband.',
      cancelledTitle:'Sync cancelled',connectHint:'Keep the sensor close. Wake it and try again.',permitHint:'Allow nearby device access in the phone settings, then try again.',
      saveHint:'Check the available storage on this device and try again.',keptBeforeRead:'No recordings were transferred or removed in this attempt.',
      safeCopies:'The app did not remove recordings without a verified journal copy.',clockFailure:'Clock check incomplete',liveFailure:'Challenge stopped',
      directoryCountIssue:'The number of recordings could not be read.',directoryEntryIssue:'An entry in the recording list could not be read.',
      fileHeaderIssue:'The file header could not be read.',fileNameIssue:'The name of the selected file could not be verified.',
      fileLengthIssue:'The recorded file length could not be verified.',fileDataIssue:'The whole file could not be read.',
      checksumIssue:'The file failed its integrity check.',unsupportedRecordIssue:'The file contains a recording format this app cannot read.',
      saveReceiptIssue:'The journal could not verify the saved copy.',verifyDirectoryIssue:'The file could not be verified in the recording list before removal.',
      verifyBytesIssue:'The second read did not confirm the same file.',deleteFileIssue:'The racket did not confirm the removal request.',
      confirmDeleteIssue:'The updated recording list did not confirm removal.',clockReadIssue:'The sensor time could not be verified.',shutdownIssue:'The racket did not confirm the end of the connection.',
      sync:'Sync workouts', adjustClock:'Check clock', clock:'Read sensor clock',
      playSteps:'Turn on the racket. Hold the Bluetooth button at the end of the handle for about two seconds until the light flashes purple slowly. Then select your racket from the list.',
      popSteps:'Turn on Bluetooth on your phone and press the orange button on the POP sensor. When it flashes blue, start the search here and select your wristband. It may appear as PIQ.',
      playRelease:'The app can remove a recording from the racket once its journal copy is verified.',
      popRelease:'The app can remove a recording from the wristband once its journal copy is verified.',
      webCopy:'Workouts will appear in this journal. The sensor keeps its copy.',
      playHelp:'Connect your racket',popHelp:'Connect your wristband',
      diag:'Connection log and diagnostics', more:'More options', challengeTitle:'POP challenge',
    },
    ru: {
      playConnect:'Подключите ракетку',popConnect:'Подключите браслет',history:'Предыдущая синхронизация',
      searching:'Поиск датчика',connecting:'Подключение к датчику',choosePlay:'Выберите свою ракетку в списке устройств.',choosePop:'Выберите свой браслет в списке устройств. Он может называться PIQ.',
      directory:'Читаем список записей',transfer:'Читаем запись',fileNumber:'Читаем файл {n} из {total}',recordNumber:'Читаем запись {n} из {total}',
      filePosition:'Файл {n} из {total}',recordPosition:'Запись {n} из {total}',checkingRead:'Проверяем полученный файл',
      saving:'Сохраняем и проверяем копию в дневнике',checkingFile:'Проверяем файл перед удалением',reclaim:'Удаляем с датчика записи, проверенные в дневнике',confirmRemoval:'Проверяем, что файл удалён',
      checkingClock:'Сверяем часы датчика',readingClock:'Читаем время датчика',pausing:'Приостанавливаем запись на браслете',restoring:'Возвращаем браслет в режим записи',closing:'Завершаем соединение',
      stopping:'Останавливаем текущую операцию',savingChallenge:'Сохраняем результат испытания',completeSync:'Синхронизация завершена',retry:'Повторить',retryClock:'Повторить сверку часов',retryLive:'Повторить испытание',
      emptyFiles:'Файлы без данных',emptyFileHint:'Ракетка вернула пустой файл. Он остался на ракетке для повторного чтения.',playEmpty:'Новых записей на ракетке нет.',popEmpty:'Новых записей на браслете нет.',
      cancelledTitle:'Синхронизация отменена',connectHint:'Поднесите датчик ближе, включите его и повторите попытку.',permitHint:'В настройках телефона разрешите приложению доступ к устройствам поблизости и повторите попытку.',
      saveHint:'Проверьте свободное место на этом устройстве и повторите попытку.',keptBeforeRead:'В этой попытке записи не переносились и не удалялись с датчика.',
      safeCopies:'Приложение не удаляло записи без проверенной копии в дневнике.',clockFailure:'Сверка часов не завершена',liveFailure:'Испытание остановлено',
      directoryCountIssue:'Не удалось прочитать количество записей.',directoryEntryIssue:'Не удалось прочитать одну из строк списка записей.',
      fileHeaderIssue:'Не удалось прочитать заголовок файла.',fileNameIssue:'Не удалось подтвердить имя выбранного файла.',
      fileLengthIssue:'Не удалось подтвердить размер файла.',fileDataIssue:'Не удалось прочитать файл целиком.',
      checksumIssue:'Контрольная сумма файла не совпала.',unsupportedRecordIssue:'Приложение не поддерживает формат записи в этом файле.',
      saveReceiptIssue:'Дневник не подтвердил сохранённую копию.',verifyDirectoryIssue:'Перед удалением не удалось подтвердить файл в списке записей.',
      verifyBytesIssue:'Повторное чтение файла не подтвердило исходную копию.',deleteFileIssue:'Ракетка не подтвердила запрос на удаление.',
      confirmDeleteIssue:'Список записей не подтвердил удаление файла.',clockReadIssue:'Не удалось подтвердить время датчика.',shutdownIssue:'Ракетка не подтвердила завершение соединения.',
      sync:'Синхронизировать тренировки', adjustClock:'Сверить часы', clock:'Прочитать часы датчика',
      playSteps:'Включите ракетку. Удерживайте кнопку Bluetooth на торце рукоятки около 2 секунд до медленного фиолетового мигания. Затем выберите ракетку в списке.',
      popSteps:'Включите Bluetooth на телефоне и нажмите оранжевую кнопку на датчике POP. Когда он замигает синим, запустите поиск здесь и выберите свой браслет. Он может отображаться под именем PIQ.',
      playRelease:'После проверки копии в дневнике приложение может удалить запись с ракетки.',
      popRelease:'После проверки копии в дневнике приложение может удалить запись с браслета.',
      webCopy:'Тренировки появятся в журнале этого устройства. На датчике останется копия.',
      playHelp:'Как подключить ракетку',popHelp:'Как подключить браслет',
      diag:'Журнал и диагностика', more:'Дополнительно', challengeTitle:'Испытание POP',
    },
    es: {
      playConnect:'Conecta la raqueta',popConnect:'Conecta la pulsera',history:'Sincronización anterior',
      searching:'Buscando el sensor',connecting:'Conectando con el sensor',choosePlay:'Selecciona tu raqueta en la lista de dispositivos.',choosePop:'Selecciona tu pulsera en la lista de dispositivos. Puede aparecer como PIQ.',
      directory:'Leyendo la lista de grabaciones',transfer:'Leyendo la grabación',fileNumber:'Leyendo el archivo {n} de {total}',recordNumber:'Leyendo la grabación {n} de {total}',
      filePosition:'Archivo {n} de {total}',recordPosition:'Grabación {n} de {total}',checkingRead:'Comprobando el archivo recibido',
      saving:'Guardando y comprobando la copia en el diario',checkingFile:'Comprobando el archivo antes de borrarlo',reclaim:'Borrando del sensor las grabaciones verificadas en el diario',confirmRemoval:'Comprobando que el archivo se haya borrado',
      checkingClock:'Comprobando el reloj del sensor',readingClock:'Leyendo la hora del sensor',pausing:'Pausando la grabación de la pulsera',restoring:'Reanudando la grabación de la pulsera',closing:'Finalizando la conexión',
      stopping:'Deteniendo la operación',savingChallenge:'Guardando el resultado del reto',completeSync:'Sincronización completada',retry:'Volver a intentar',retryClock:'Volver a comprobar el reloj',retryLive:'Reintentar el reto',
      emptyFiles:'Archivos sin datos',emptyFileHint:'La raqueta devolvió un archivo vacío. Sigue en la raqueta para otra lectura.',playEmpty:'No hay grabaciones en la raqueta.',popEmpty:'No hay grabaciones en la pulsera.',
      cancelledTitle:'Sincronización cancelada',connectHint:'Acerca el sensor, enciéndelo y vuelve a intentarlo.',permitHint:'Permite el acceso a dispositivos cercanos en los ajustes del teléfono y vuelve a intentarlo.',
      saveHint:'Comprueba el espacio disponible en este dispositivo y vuelve a intentarlo.',keptBeforeRead:'En este intento no se transfirieron ni se borraron grabaciones.',
      safeCopies:'La aplicación no borró las grabaciones sin una copia verificada en el diario.',clockFailure:'Comprobación del reloj incompleta',liveFailure:'Reto detenido',
      directoryCountIssue:'No se pudo leer el número de grabaciones.',directoryEntryIssue:'No se pudo leer una entrada de la lista de grabaciones.',
      fileHeaderIssue:'No se pudo leer la cabecera del archivo.',fileNameIssue:'No se pudo verificar el nombre del archivo seleccionado.',
      fileLengthIssue:'No se pudo verificar el tamaño del archivo.',fileDataIssue:'No se pudo leer el archivo completo.',
      checksumIssue:'El archivo no superó la comprobación de integridad.',unsupportedRecordIssue:'La aplicación no admite el formato de la grabación en este archivo.',
      saveReceiptIssue:'El diario no pudo verificar la copia guardada.',verifyDirectoryIssue:'No se pudo verificar el archivo en la lista de grabaciones antes de borrarlo.',
      verifyBytesIssue:'La segunda lectura no confirmó el mismo archivo.',deleteFileIssue:'La raqueta no confirmó la solicitud de borrado.',
      confirmDeleteIssue:'La nueva lista de grabaciones no confirmó el borrado.',clockReadIssue:'No se pudo verificar la hora del sensor.',shutdownIssue:'La raqueta no confirmó el fin de la conexión.',
      sync:'Sincronizar entrenamientos', adjustClock:'Comprobar el reloj', clock:'Leer la hora del sensor',
      playSteps:'Enciende la raqueta. Mantén pulsado el botón Bluetooth del extremo de la empuñadura unos dos segundos hasta que la luz violeta parpadee despacio. Después selecciona tu raqueta en la lista.',
      popSteps:'Activa el Bluetooth del teléfono y pulsa el botón naranja del sensor POP. Cuando parpadee en azul, inicia la búsqueda aquí y selecciona tu pulsera. Puede aparecer como PIQ.',
      playRelease:'La aplicación puede borrar una grabación de la raqueta tras verificar su copia en el diario.',
      popRelease:'La aplicación puede borrar una grabación de la pulsera tras verificar su copia en el diario.',
      webCopy:'Los entrenamientos aparecerán en este diario. El sensor conservará su copia.',
      playHelp:'Cómo conectar la raqueta',popHelp:'Cómo conectar la pulsera',
      diag:'Registro y diagnóstico',more:'Más opciones',challengeTitle:'Reto POP',
    }
  };

  function load(key, fallback) {
    try { return JSON.parse(root.localStorage.getItem(key)) || memory.get(key) || fallback; }
    catch (_) { return memory.get(key) || fallback; }
  }
  function store(key, value) {
    memory.set(key, value);
    try { root.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
  }
  function textNode(tag, text) {
    const node = root.document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(label, fn) {
    const item = textNode('button', label);
    item.type = 'button';
    item.addEventListener('click', fn);
    return item;
  }
  function select(labelText, values, names) {
    const wrap = textNode('label', labelText + ' ');
    const input = textNode('select');
    for (const value of values) {
      const option = textNode('option', names[value] || String(value));
      option.value = value;
      input.appendChild(option);
    }
    wrap.appendChild(input);
    return { wrap, input };
  }
  function scrub(value) {
    if (typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) return value;
    if (typeof value !== 'string') return undefined;
    return value.replace(/(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}/gi, '[redacted]').replace(/[\r\n\t]/g, ' ').slice(0, 100);
  }
  const keptReasons = ['unverifiedDeleted','unverifiedCopies','protectedRecordings'];
  const countFields = ['count','received','saved','newEntries','alreadyStored','previouslyDeleted','removed','released','retained','unknownRemovals','unserialized','emptyTransfers','partialRecordings','idleRecordings','skipped',...keptReasons];
  const radioCodes = new Set(['pick','sync','clock','adjustClock','challenge','done','unreported','unavailable','busy','cancelled','permission','timeout','disconnected','protocol','connection','invalid','overflow','storage','verification','recovery','liveRecording','refused','directoryChanged','removalUnconfirmed','clockUnknown','clockUnverified']);
  const stages = new Set(['pick','connecting','connected','pause','directory','transfer','save','cleanup','clock','restore','shutdown','done','failed','failure']);
  const stageDetails = new Set(['directoryCount','directoryEntry','fileHeader','fileName','fileLength','fileData','checksum','unsupportedRecord','saveReceipt','verifyDirectory','verifyBytes','deleteFile','confirmDelete','clockRead','shutdown']);
  const clockCodes = new Set(['clockUnknown','clockUnverified','verification']);
  const sensorDate = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})?$/;
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const natural = value => Number.isSafeInteger(value) && value >= 0;
  function timestamp(value) {
    if (typeof value !== 'string' && !natural(value)) return null;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? date.toISOString() : null;
  }
  function timeElement(value, lang) {
    const stamp = timestamp(value);
    if (!stamp) return null;
    const date = new Date(stamp);
    const node = textNode('time',date.toLocaleString(lang,{day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'}));
    node.dateTime = stamp;
    return node;
  }
  function clockFields(source, target) {
    if (typeof source.deviceTime === 'string' && sensorDate.test(source.deviceTime)) target.deviceTime = source.deviceTime;
    if (Number.isFinite(source.offsetSeconds)) target.offsetSeconds = source.offsetSeconds;
    if (typeof source.firmware === 'string' && /^\d{1,3}(?:\.\d{1,3}){1,3}$/.test(source.firmware)) target.firmware = source.firmware;
    if (natural(source.batteryMv) && source.batteryMv < 65535) target.batteryMv = source.batteryMv;
    if (natural(source.batteryPercent) && source.batteryPercent <= 100) target.batteryPercent = source.batteryPercent;
    if (natural(source.freeKiB) && source.freeKiB <= 262140) target.freeKiB = source.freeKiB;
  }
  function workoutReceipt(value) {
    if (!record(value)) return null;
    const source = record(value.counts) ? value.counts : value;
    const counts = {};
    for (const key of countFields) if (natural(source[key])) counts[key] = source[key];
    for (const key of ['directoryChecked','emptyDirectory','noNew','classificationKnown','shutdownUnconfirmed','recoveryUnconfirmed','clockAdjusted','cleanupRequested']) {
      if (typeof source[key] === 'boolean') counts[key] = source[key];
    }
    if (clockCodes.has(source.clockWarning)) counts.clockWarning = source.clockWarning;
    clockFields(source,counts);
    const receipt = {counts};
    if (timestamp(value.at)) receipt.at = timestamp(value.at);
    if (value.error) receipt.error = radioCodes.has(value.error) ? value.error : 'connection';
    if (radioCodes.has(value.previous)) receipt.previous = value.previous;
    const stage = value.stage || source.stage;
    if (stages.has(stage)) receipt.stage = stage;
    const detail = value.detail || source.detail;
    if (stageDetails.has(detail)) receipt.detail = detail;
    return receipt;
  }
  function readWorkoutDirectory(counts) {
    return counts.directoryChecked === true || typeof counts.emptyDirectory === 'boolean' || counts.noNew === true || countFields.some(key => counts[key] > 0);
  }
  function clockFor(history) {
    const receipt = history.lastTransfer, counts = receipt && receipt.counts;
    const reading = history.clock;
    if (!counts || (reading && (!receipt.at || (reading.at && reading.at >= receipt.at)))) return reading;
    const status = counts.clockWarning || (receipt.error === 'clockUnverified' ? receipt.error : null);
    const measured = !!counts.deviceTime && Number.isFinite(counts.offsetSeconds);
    if (!status && !measured && counts.clockAdjusted !== true) return reading;
    if (reading && (status ? reading.status === status : reading.verified && !reading.status &&
      (reading.deviceTime === counts.deviceTime && measured || reading.adjusted && counts.clockAdjusted))) return reading;
    // Legacy receipts can contain a clock verdict without a separate measurement time.
    const fallback = {verified:!status, adjusted:counts.clockAdjusted, status};
    clockFields(counts,fallback);
    return fallback;
  }
  function observation(device) {
    const kind = String(device || '').toUpperCase();
    if (kind !== 'PLAY' && kind !== 'POP') return {};
    const history = load('tennis-trace-radio-' + kind, {}), result = {};
    for (const key of ['lastAttempt','lastSuccess','lastWorkoutSuccess']) if (timestamp(history[key])) result[key] = timestamp(history[key]);
    if (radioCodes.has(history.phase)) result.phase = history.phase;
    for (const key of ['lastStop','lastError','lastWorkoutAttempt','lastClockAttempt']) {
      const mark = history[key];
      if (!record(mark) || !(radioCodes.has(mark.code) || (key === 'lastWorkoutAttempt' && mark.code === 'pending')) || !timestamp(mark.at)) continue;
      const clean = {code:mark.code, at:timestamp(mark.at)};
      if (stages.has(mark.stage)) clean.stage = mark.stage;
      if (stageDetails.has(mark.detail)) clean.detail = mark.detail;
      if (['sync','clock','adjustClock','challenge'].includes(mark.action)) clean.action = mark.action;
      if (radioCodes.has(mark.previous)) clean.previous = mark.previous;
      if (typeof mark.hasTransfer === 'boolean') clean.hasTransfer = mark.hasTransfer;
      if (typeof mark.observed === 'boolean') clean.observed = mark.observed;
      if (mark.recoveryUnconfirmed === true) clean.recoveryUnconfirmed = true;
      result[key] = clean;
    }
    const transfer = workoutReceipt(history.lastTransfer);
    if (transfer) result.lastTransfer = transfer;
    const clock = history.clock;
    if (record(clock) && (typeof clock.verified === 'boolean' || clockCodes.has(clock.status))) {
      result.clock = {};
      if (timestamp(clock.at)) result.clock.at = timestamp(clock.at);
      if (typeof clock.verified === 'boolean') result.clock.verified = clock.verified;
      if (typeof clock.adjusted === 'boolean') result.clock.adjusted = clock.adjusted;
      if (clockCodes.has(clock.status)) result.clock.status = clock.status;
      clockFields(clock,result.clock);
    }
    return result;
  }

  function diagnostics(device, mode) {
    const now = new Date();
    const offset = -now.getTimezoneOffset();
    const pair = n => String(n).padStart(2,'0');
    const wall = `${now.getFullYear()}-${pair(now.getMonth()+1)}-${pair(now.getDate())}T${pair(now.getHours())}:${pair(now.getMinutes())}:${pair(now.getSeconds())}`;
    const zone = (offset >= 0 ? '+' : '-') + pair(Math.floor(Math.abs(offset)/60)) + ':' + pair(Math.abs(offset)%60);
    const report = { device, transport: mode || 'unavailable', localTime: wall + zone, utcOffsetMinutes: offset };
    Object.assign(report,observation(device));
    const ua = root.navigator.userAgent || '';
    const chromium = /(?:Chrome|Chromium)\/([\d.]+)/.exec(ua);
    if (chromium) report.chromium = chromium[1];
    if (root.TennisJournal && typeof root.TennisJournal.exchange === 'function') {
      try {
        const reply = JSON.parse(root.TennisJournal.exchange(JSON.stringify({ op: 'diagnostics' })));
        if (reply.ok && reply.value) {
          const info = reply.value;
          for (const key of ['sdk','android','model','build','appVersion','versionCode','webView','localTime']) {
            if (scrub(info[key]) !== undefined) report[key] = scrub(info[key]);
          }
          if (info.webView && typeof info.webView === 'object') {
            report.webView = {};
            for (const key of ['package','packageName','version','versionName']) if (scrub(info.webView[key]) !== undefined) report.webView[key] = scrub(info.webView[key]);
          }
          if (info.bluetooth) {
            report.bluetooth = {};
            for (const key of ['available','phase','enabled','permissionGranted','lastAttempt','lastSuccess']) {
              if (scrub(info.bluetooth[key]) !== undefined) report.bluetooth[key] = scrub(info.bluetooth[key]);
            }
            const permissions = info.bluetooth.permissions;
            if (permissions && typeof permissions === 'object' && !Array.isArray(permissions)) {
              report.bluetooth.permissions = {};
              for (const [name, granted] of Object.entries(permissions)) {
                if (/^(?:android\.permission\.)?[A-Z_]+$/.test(name) && typeof granted === 'boolean') report.bluetooth.permissions[name] = granted;
              }
            }
          }
          if (info.usb) {
            report.usb = {};
            for (const key of ['devices','accessories']) {
              const value = info.usb[key];
              if (Array.isArray(value)) report.usb[key] = value.length;
              else if (Number.isSafeInteger(value)) report.usb[key] = value;
            }
            if (typeof info.usb.present === 'boolean') report.usb.present = info.usb.present;
          }
        }
      } catch (_) { /* Browser and older native bridges can still report their own timestamps. */ }
    }
    return JSON.stringify(report, null, 2);
  }

  function ioFor(link, signal, maxTime) {
    const timeout = value => Math.max(1, Math.min(Number.isFinite(value) ? value : 10000, maxTime));
    return {
      signal, native: !!link.native, services: link.services, sensorKey: link.sensorKey,
      read: (channel, count, ms) => link.read(channel, count, signal, timeout(ms)),
      packet: (channel, ms) => link.read(channel, null, signal, timeout(ms)),
      nextPacket: (channels, ms) => link.nextPacket(channels, signal, timeout(ms)),
      write: (channel, bytes) => link.write(channel, bytes, signal),
      subscribe: channel => link.subscribe(channel, signal)
    };
  }
  async function save(rows, ingest) {
    if (!Array.isArray(rows) || !rows.length || !rows.every(row => row && typeof row.id === 'string') || typeof ingest !== 'function') throw radio.error('storage');
    let receipt;
    try { receipt = await ingest(rows); } catch (_) { throw radio.error('storage'); }
    if (!receipt || receipt.durable !== true || !Array.isArray(receipt.savedIds)) throw radio.error('storage');
    const requested = new Set(rows.map(row => row.id));
    const verified = values => Array.isArray(values) ? [...new Set(values.filter(id => requested.has(id)))] : [];
    const savedIds = verified(receipt.savedIds);
    const result = { durable: true, savedIds, deletedIds: verified(receipt.deletedIds),
      classificationKnown: Array.isArray(receipt.newIds || receipt.insertedIds) && Array.isArray(receipt.existingIds),
      newIds: verified(receipt.newIds || receipt.insertedIds), existingIds: verified(receipt.existingIds),
      verifiedRawIds: verified(receipt.verifiedRawIds), verifiedDeletedIds: verified(receipt.verifiedDeletedIds) };
    if (Array.isArray(receipt.updatedIds)) result.updatedIds = verified(receipt.updatedIds);
    if (record(receipt.journalIds)) {
      result.journalIds = Object.create(null);
      for (const id of savedIds) {
        if (!Object.prototype.hasOwnProperty.call(receipt.journalIds,id)) continue;
        const key = receipt.journalIds[id];
        if (typeof key === 'string' && key.length <= 512 && key.trim() && !key.includes('\u0000')) result.journalIds[id] = key;
      }
    }
    if (Array.isArray(receipt.idleIds)) {
      const saved = new Set(savedIds);
      result.idleIds = verified(receipt.idleIds).filter(id => saved.has(id));
    }
    return result;
  }
  function collectSyncReports(reports, rows, receipt, device, native) {
    const saved = new Set(receipt.savedIds), excluded = new Set([...receipt.deletedIds, ...(receipt.idleIds || [])]);
    const changed = new Set([...receipt.newIds, ...(receipt.updatedIds || [])]);
    const rawProof = native ? new Set(receipt.verifiedRawIds) : null;
    for (const row of rows) {
      const id = row.id;
      if (device === 'POP' && row.popWire && row.popWire.complete !== true) reports.complete = false;
      if (excluded.has(id) || (!receipt.idleIds && row.sensorIdle === true)) { reports.ids.delete(id); continue; }
      const storedAs = receipt.journalIds && receipt.journalIds[id];
      if (!saved.has(id) || rawProof && !rawProof.has(id) && !storedAs) { reports.complete = false; continue; }
      const previous = reports.ids.get(id);
      const journalId = storedAs || previous && previous.journalId || id;
      reports.ids.set(id,{journalId,changed:changed.has(id) || !!(previous && previous.changed)});
    }
  }
  function challengeValue(value) {
    if (!value || !['forehand','backhand','serve'].includes(value.kind) || ![5,10,20,50].includes(value.target) ||
        !Number.isSafeInteger(value.hits) || value.hits < 0 || value.hits > value.target || typeof value.at !== 'string' || value.at.length > 35 || !Number.isFinite(Date.parse(value.at))) throw radio.error('invalid');
    const result = { kind: value.kind, target: value.target, hits: value.hits, at: new Date(value.at).toISOString() };
    if (typeof value.started === 'string' && Number.isFinite(Date.parse(value.started))) result.started = new Date(value.started).toISOString();
    if (Array.isArray(value.scores)) {
      if (value.scores.length > value.hits || !value.scores.every(score => score === null || (Number.isInteger(score) && score >= 0 && score <= 100))) throw radio.error('invalid');
      result.scores = value.scores.slice();
    }
    if (Number.isFinite(value.sessionScore) && value.sessionScore >= 0 && value.sessionScore <= 100) result.sessionScore = value.sessionScore;
    return result;
  }
  function aggregate(value) {
    const measured = (value.scores || []).filter(score => score !== null);
    return { kind:value.kind, target:value.target, measured:measured.length, sum:measured.reduce((sum,n) => sum+n, 0) };
  }
  function encodeResult(value) {
    const item = aggregate(challengeValue(value));
    return ['TT1',item.kind,item.target,item.measured,item.sum].join('.');
  }
  function decodeResult(code) {
    const match = typeof code === 'string' && /^TT1\.(forehand|backhand|serve)\.(5|10|20|50)\.(0|[1-9]\d?)\.(0|[1-9]\d{0,3})$/.exec(code.trim());
    if (!match) throw radio.error('invalid');
    const item = { kind:match[1], target:Number(match[2]), measured:Number(match[3]), sum:Number(match[4]) };
    if (item.measured > item.target || item.sum > 100 * item.measured) throw radio.error('invalid');
    return item;
  }
  function journalChallenge(value) {
    const api = root.TennisTraceChallenge;
    if (!api || typeof api.saveResult !== 'function') return null;
    const entry = { kind:value.kind, target:value.target, started:value.started || value.at, token:encodeResult(value), scores:value.scores || [] };
    if (Number.isFinite(value.sessionScore)) entry.sessionScore = value.sessionScore;
    if (value.peer) entry.peer = value.peer;
    return Promise.resolve(api.saveResult(entry));
  }

  function fact(list, label, value, lang) {
    if (value === undefined || value === null) return;
    const row = textNode('div'), detail = textNode('dd');
    if (typeof value === 'object') detail.appendChild(value);
    else detail.textContent = typeof value === 'number' ? value.toLocaleString(lang) : value;
    row.append(textNode('dt',label),detail);
    list.appendChild(row);
  }
  function receiptCard(label, at, lang, current) {
    const card = textNode('section'), head = textNode('header');
    card.className = 'sync-receipt';
    if (current) return card;
    card.setAttribute('aria-label',label);
    head.className = 'sync-receipt-head'; head.appendChild(textNode('h2',label));
    const time = timeElement(at,lang);
    if (time) head.appendChild(time);
    card.appendChild(head);
    return card;
  }
  function note(card, message, style) {
    const line = textNode('p',message); line.className = style; card.appendChild(line);
  }
  function failureNotes(card, mark, m) {
    const code = mark.error || mark.code, detail = stageDetails.has(mark.detail) && m[mark.detail+'Issue'];
    if (detail) note(card,detail,'sync-warning');
    if (m[code] && !(detail && ['protocol','verification','storage'].includes(code))) note(card,m[code],'sync-warning');
    const hint = code === 'permission' ? m.permitHint : code === 'storage' ? m.saveHint :
      ['timeout','disconnected','overflow'].includes(code) ? m.connectHint : null;
    if (hint) note(card,hint,'sync-records-hint');
  }
  function keptHeading(c,device,m) {
    if (c.cleanupRequested === false || !(c.retained > 0 || keptReasons.some(key => c[key] > 0))) return '';
    return device === 'PLAY' ? m.playKept : m.popKept;
  }
  function explainRetention(container,c,m,lang,device,failed = false) {
    if (c.cleanupRequested === false) {
      if (c.retained > 0) note(container,m.copyOnly,'sync-records-hint');
      return;
    }
    const reasons = keptReasons.filter(key => c[key] > 0);
    if (reasons.length) {
      const list = textNode('dl'); list.className = 'sync-facts sync-kept-reasons';
      for (const key of reasons) fact(list,device === 'POP' && key === 'unverifiedDeleted' ? m.popUnverifiedDeleted : m[key],c[key],lang);
      container.appendChild(list);
    } else if (c.retained > 0 && !failed && !c.unserialized && !c.partialRecordings && !c.unknownRemovals) {
      note(container,m.keptUnspecified,'sync-records-hint');
    }
  }
  function showWorkouts(report, history, m, lang, device, current) {
    const oldDetails = report.querySelector('details'), keepOpen = oldDetails && oldDetails.open;
    report.textContent = '';
    const last = history.lastTransfer, attempt = history.lastWorkoutAttempt;
    if (attempt && !attempt.hasTransfer && attempt.code !== 'done') {
      const card = receiptCard(m.workoutAttempt,attempt.at,lang,current);
      if (!current || ['pending','unreported'].includes(attempt.code)) note(card,attempt.code === 'pending' ? m.noFinish : attempt.code === 'unreported' ? m.noCounts : m.notRead,'sync-outcome');
      if (!['pending','unreported'].includes(attempt.code)) {
        if (attempt.code !== 'cancelled' || !current) failureNotes(card,attempt,m);
        if (['pick','connecting','connected','directory','pause'].includes(attempt.stage)) note(card,m.keptBeforeRead,'sync-records-hint');
      }
      if (attempt.recoveryUnconfirmed && attempt.code !== 'recovery') note(card,m.recovery,'sync-warning');
      report.appendChild(card);
    }
    if (last) {
      const c = last.counts, checked = readWorkoutDirectory(c);
      const card = receiptCard(last.error && !checked ? m.workoutAttempt : m.lastResult,last.at,lang,current);
      const totals = textNode('dl'), technical = textNode('dl');
      totals.className = 'sync-totals'; technical.className = 'sync-facts';
      const idle = device === 'PLAY' && c.idleRecordings > 0;
      const kept = keptHeading(c,device,m);
      const anySessions = [c.newEntries,c.alreadyStored,c.previouslyDeleted,c.received,c.saved,c.count].some(n => n > 0);
      const unread = device === 'PLAY' && c.retained > 0 && !idle && !anySessions && (c.received === 0 || c.unserialized > 0);
      const empty = !last.error && c.emptyDirectory === true && !countFields.some(key => c[key] > 0);
      const classified = c.classificationKnown !== false;
      const noNew = !last.error && !unread && !c.partialRecordings && !c.unknownRemovals && !(c.newEntries > 0) &&
        (c.noNew === true || (c.classificationKnown === true && c.newEntries === 0 && checked));
      let headline = '';
      if (last.error) headline = checked ? m.incomplete : m.notRead;
      else if (c.partialRecordings || c.unknownRemovals || c.emptyTransfers) headline = m.incomplete;
      else if (kept) headline = kept;
      else if (unread && !c.unserialized) headline = m.unreadFiles;
      else if (empty) headline = device === 'PLAY' ? m.playEmpty : m.popEmpty;
      else if (noNew && !idle) headline = m.noNew;
      if (!empty && (!last.error || anySessions)) {
        if (classified) {
          if (c.newEntries > 0) fact(totals,m.newEntries,c.newEntries,lang);
          if (c.alreadyStored > 0) fact(totals,m.alreadyStored,c.alreadyStored,lang);
        }
        if (!idle && (!c.unserialized || anySessions) && (!classified || (!totals.childElementCount && !(c.previouslyDeleted > 0))) && (!headline || anySessions)) {
          if (natural(c.saved)) fact(totals,m.stored,c.saved,lang);
          else if (natural(c.received)) fact(totals,m.records,c.received,lang);
          else if (natural(c.count)) fact(totals,device === 'PLAY' ? m.records : m.stored,c.count,lang);
          else if (classified && natural(c.newEntries)) fact(totals,m.newEntries,c.newEntries,lang);
        }
        if (c.previouslyDeleted > 0) fact(totals,m.previouslyDeleted,c.previouslyDeleted,lang);
      }
      if (idle) fact(totals,m.idleRecordings,c.idleRecordings,lang);
      if (c.partialRecordings > 0) fact(totals,m.partialRecordings,c.partialRecordings,lang);
      const missingSlots = (c.unserialized || 0) - (c.emptyTransfers || 0);
      if (missingSlots > 0) fact(totals,m.unserialized,missingSlots,lang);
      if (c.emptyTransfers > 0) fact(totals,m.emptyFiles,c.emptyTransfers,lang);
      if (!headline && !totals.childElementCount) headline = m.noCounts;
      if (headline && !(current && [m.incomplete,m.notRead,kept].includes(headline))) note(card,headline,'sync-outcome');
      if (totals.childElementCount) card.appendChild(totals);
      if (idle) note(card,m.idleLocation,'sync-records-hint');
      if (c.emptyTransfers > 0) note(card,m.emptyFileHint,'sync-warning');
      if (c.unknownRemovals || last.error === 'removalUnconfirmed') note(card,m.removalUnconfirmed,'sync-warning');
      if (c.partialRecordings) note(card,m.partialHelp,'sync-warning');
      if (c.clockWarning && last.error !== c.clockWarning) note(card,m[c.clockWarning],'sync-warning');
      if (c.recoveryUnconfirmed && last.error !== 'recovery') note(card,m.recovery,'sync-warning');
      if (last.error && last.error !== 'removalUnconfirmed' && !(c.partialRecordings && last.error === 'verification') && !(current && last.error === 'cancelled')) failureNotes(card,last,m);
      const removed = natural(c.removed) ? c.removed : c.released;
      const retainedLabel = device === 'POP' ? m.popRetained : c.unserialized ? m.retainedSlots : m.playRetained;
      if (removed > 0 || c.retained > 0 || last.error && (natural(c.saved) || c.unknownRemovals)) {
        const memory = textNode('dl'); memory.className = kept || last.error ? 'sync-memory' : 'sync-facts';
        if (last.error && natural(c.saved)) fact(memory,m.storedRecordings,c.saved,lang);
        if (removed > 0) fact(memory,device === 'PLAY' ? m.playRemoved : m.popRemoved,removed,lang);
        if (c.retained > 0) fact(memory,retainedLabel,c.retained,lang);
        if (c.unknownRemovals > 0) fact(memory,m.unknownRemovals,c.unknownRemovals,lang);
        card.appendChild(memory);
      }
      explainRetention(card,c,m,lang,device,!!last.error);
      if (last.error && !c.retained && !c.unknownRemovals && !c.removed && !c.released) note(card,m.safeCopies,'sync-records-hint');
      if (c.received > 0 && (idle || classified && natural(c.newEntries) || natural(c.saved))) fact(technical,idle ? m.receivedRecordings : m.records,c.received,lang);
      if (c.saved > 0 && (idle || classified && natural(c.newEntries))) fact(technical,idle ? m.storedRecordings : m.stored,c.saved,lang);
      if (history.lastWorkoutSuccess && last.error && history.lastWorkoutSuccess !== last.at) fact(technical,m.previousSync,timeElement(history.lastWorkoutSuccess,lang),lang);
      if (technical.childElementCount || c.shutdownUnconfirmed || last.previous) {
        const details = textNode('details'); details.className = 'sync-receipt-details'; details.open = !!keepOpen;
        details.appendChild(textNode('summary',m.details));
        if (technical.childElementCount) details.appendChild(technical);
        if (c.shutdownUnconfirmed) note(details,m.shutdownUnconfirmed,'sync-warning');
        if (last.previous && last.previous !== last.error) note(details,m[last.previous],'sync-warning');
        card.appendChild(details);
      }
      report.appendChild(card);
    }
  }
  function clockMessage(clock,m,lang) {
    if (!clock) return '';
    if (clock.status === 'clockUnverified' || clock.status === 'clockUnknown') return m[clock.status];
    if (clock.status === 'verification' || clock.verified === false) return m.clockNotChecked;
    if (Number.isFinite(clock.offsetSeconds) && Math.abs(clock.offsetSeconds) > 5) {
      return m.clockApart.replace('{n}',Math.abs(clock.offsetSeconds).toLocaleString(lang,{maximumFractionDigits:1}));
    }
    if (clock.adjusted) return m.clockAdjusted;
    return Number.isFinite(clock.offsetSeconds) ? m.clockChecked : m.clockRead;
  }
  function supportedLanguage(language) {
    const requested = String(language || 'en').toLowerCase().split('-')[0];
    return Object.prototype.hasOwnProperty.call(messages,requested) ? requested : 'en';
  }
  function sensorFacts(list,values,m,lang) {
    if (values.firmware) fact(list,m.firmware,values.firmware,lang);
    if (natural(values.batteryMv)) fact(list,m.battery,values.batteryMv.toLocaleString(lang)+' mV',lang);
    if (natural(values.batteryPercent)) fact(list,m.batteryLevel,values.batteryPercent.toLocaleString(lang)+'%',lang);
    if (natural(values.freeKiB)) fact(list,m.freeMemory,values.freeKiB.toLocaleString(lang)+' KiB',lang);
  }
  function appendReportFacts(container,device,language,counts,clock) {
    if (!container || !['PLAY','POP'].includes(device)) return false;
    const initialSize = container.childElementCount;
    const lang = supportedLanguage(language), m = {...messages[lang], ...transferWords[lang]};
    const measured = {};
    if (record(clock)) {
      clockFields(clock,measured);
      if (clockCodes.has(clock.status)) measured.clockWarning = clock.status;
      if (typeof clock.adjusted === 'boolean') measured.clockAdjusted = clock.adjusted;
    }
    const values = {...measured, ...workoutReceipt({counts}).counts};
    const reading = clockMessage(clockFor({lastTransfer:{counts:values}}),m,lang);
    if (reading) note(container,reading,values.clockWarning ? 'sync-warning' : 'sync-clock-message');
    const facts = textNode('dl'); facts.className = 'sync-facts';
    if (values.deviceTime) fact(facts,m.deviceTime,timeElement(values.deviceTime,lang),lang);
    sensorFacts(facts,values,m,lang);
    const removed = natural(values.removed) ? values.removed : values.released;
    const retainedLabel = device === 'POP' ? m.popRetained : values.unserialized ? m.retainedSlots : m.playRetained;
    if (natural(removed)) fact(facts,device === 'PLAY' ? m.playRemoved : m.popRemoved,removed,lang);
    if (natural(values.retained)) fact(facts,retainedLabel,values.retained,lang);
    if (facts.childElementCount) container.appendChild(facts);
    explainRetention(container,values,m,lang,device);
    return container.childElementCount > initialSize;
  }

  function mount(element, options) {
    if (mounts.has(element)) mounts.get(element)();
    const device = String(options.device || 'PLAY').toUpperCase() === 'POP' ? 'POP' : 'PLAY';
    const lang = supportedLanguage(options.language);
    const m = { ...messages[lang], ...transferWords[lang], ...syncCopy[lang] };
    const mode = radio.mode(device);
    const recordKey = 'tennis-trace-radio-' + device;
    const challengeKey = 'tennis-trace-challenges-v1';
    const host = textNode('section'); host.className = 'tennis-radio';
    const controls = textNode('div'); controls.className = 'sync-actions';
    const prefix = device === 'PLAY' ? 'play' : 'pop';
    const current = textNode('section'); current.className = 'sync-current';
    const statusLine = textNode('div'); statusLine.className = 'sync-status-line';
    const spinner = textNode('span'); spinner.className = 'sync-spinner'; spinner.setAttribute('role','progressbar'); spinner.hidden = true;
    const liveStatus = textNode('div'); liveStatus.setAttribute('role','status'); liveStatus.setAttribute('aria-atomic','true');
    const title = textNode('h2'), description = textNode('p'), percentage = textNode('span'), meter = textNode('progress');
    title.tabIndex = -1; description.className = 'sync-current-description'; percentage.className = 'sync-percent';
    meter.max = 100; meter.hidden = percentage.hidden = true;
    percentage.setAttribute('aria-hidden','true');
    const currentReport = textNode('div'); currentReport.className = 'sync-current-report';
    liveStatus.append(title,description,percentage,currentReport);
    statusLine.append(spinner,liveStatus);
    current.append(statusLine,meter,controls);
    const historyPanel = textNode('details'); historyPanel.className = 'sync-history';
    const historySummary = textNode('summary',m.history);
    const report = textNode('div'); report.className = 'sync-report';
    historyPanel.append(historySummary,report);
    const clockPanel = textNode('section'); clockPanel.className = 'sync-clock'; clockPanel.setAttribute('aria-label',m.sensorClock);
    const clockHead = textNode('header'); clockHead.appendChild(textNode('h2',m.sensorClock));
    const clockHistory = textNode('details'); clockHistory.className = 'sync-clock-history';
    const clockBody = textNode('div'); clockBody.className = 'sync-clock-reading';
    clockHistory.append(textNode('summary',m.clockCheck),clockBody);
    const releaseHint = textNode('p',mode === 'native' ? m[prefix+'Release'] : m.webCopy);
    const extra = textNode('details'); extra.className='sync-help'; extra.appendChild(textNode('summary',m.more));
    const liveGroup = textNode('details'); liveGroup.className='sync-challenge'; liveGroup.appendChild(textNode('summary',m.challengeTitle));
    const feedback = textNode('p'); feedback.className='sync-progress'; feedback.hidden=true; feedback.setAttribute('role','status');
    const dates = textNode('dl'); dates.className='sync-facts';
    const clockDetail = textNode('p');
    const liveSetup = textNode('div');
    const kind = select(m.challengeKind,['forehand','backhand','serve'],m);
    const target = select(m.target,[5,10,20,50],{});
    liveSetup.appendChild(kind.wrap); liveSetup.appendChild(target.wrap);
    const field = textNode('textarea'); field.readOnly = true; field.hidden = true; field.setAttribute('aria-label',m.copy);
    const comparison = textNode('div'); const resultText = textNode('p');
    const savedChoice = textNode('select'); savedChoice.setAttribute('aria-label',m.previous);
    let selectedAt = null;
    const comparisonText = textNode('p'); const otherCode = textNode('input'); otherCode.type = 'text'; otherCode.maxLength = 4100;
    otherCode.placeholder = m.code; otherCode.setAttribute('aria-label',m.code);
    const actions = new Map();
    let own = null, disposed = false, completed = null;
    const say = string => { if (!disposed && !own) { feedback.textContent = string; feedback.hidden = !string; } };
    function display(phase, heading, message = '', percent) {
      if (disposed) return;
      current.dataset.phase = phase;
      if (title.textContent !== heading) title.textContent = heading;
      if (description.textContent !== message) description.textContent = message;
      description.hidden = !message;
      const measured = Number.isFinite(percent) && percent >= 0 && percent <= 100;
      spinner.hidden = measured || !own || ['idle','complete','retained','incomplete'].includes(phase);
      if (!spinner.hidden) spinner.setAttribute('aria-label',heading);
      meter.hidden = percentage.hidden = !measured;
      if (measured) {
        meter.value = percent;
        meter.setAttribute('aria-label',heading);
        const label = (percent/100).toLocaleString(lang,{style:'percent',maximumFractionDigits:0});
        if (percentage.textContent !== label) percentage.textContent = label;
      } else {
        percentage.textContent = '';
        meter.removeAttribute('value');
      }
    }
    function displayStage(job, name, info = {}) {
      if (disposed || own !== job || job.controller.signal.aborted || job.finishing || !stages.has(name)) return;
      const data = record(info) ? info : {};
      const detail = typeof info === 'string' ? info : data.detail;
      job.stage = name;
      job.detail = stageDetails.has(detail) ? detail : null;
      const position = natural(data.index) && data.index > 0 && natural(data.total) && data.index <= data.total;
      const numbered = pattern => pattern.replace('{n}',data.index.toLocaleString(lang)).replace('{total}',data.total.toLocaleString(lang));
      const titles = {pick:m.searching,connecting:m.connecting,connected:m.work,pause:m.pausing,directory:m.directory,
        transfer:m.transfer,save:m.saving,cleanup:m.reclaim,clock:job.action === 'clock' ? m.readingClock : m.checkingClock,
        restore:m.restoring,shutdown:m.closing};
      let heading = titles[name];
      if (!heading) return;
      let context = name === 'pick' ? (device === 'PLAY' ? m.choosePlay : m.choosePop) : '';
      if (position) {
        if (name === 'transfer') heading = numbered(device === 'PLAY' ? m.fileNumber : m.recordNumber);
        else if (['directory','save','cleanup'].includes(name)) context = numbered(device === 'PLAY' ? m.filePosition : m.recordPosition);
      }
      if (name === 'transfer' && ['checksum','unsupportedRecord'].includes(detail)) {
        heading = m.checkingRead;
        if (position) context = numbered(m.filePosition);
      }
      if (name === 'cleanup' && ['verifyDirectory','verifyBytes'].includes(detail)) heading = m.checkingFile;
      if (name === 'cleanup' && detail === 'confirmDelete') heading = m.confirmRemoval;
      display(name,heading,context,name === 'transfer' ? data.percent : null);
    }
    let lastReportKey, lastClockKey;
    function renderHistory() {
      const history = observation(device);
      const previousHistory = own ? own.prior : completed && completed.action === 'sync' ? completed.prior : history;
      const reportKey = JSON.stringify([previousHistory.lastTransfer,previousHistory.lastWorkoutAttempt,previousHistory.lastWorkoutSuccess]);
      if (reportKey !== lastReportKey) {
        showWorkouts(report,previousHistory,m,lang,device,false); lastReportKey = reportKey;
      }
      historyPanel.hidden = !report.childElementCount;
      const clock = clockFor(history), lastCheck = history.lastClockAttempt;
      const failedCheck = lastCheck && lastCheck.code !== 'done' && !lastCheck.observed && (!clock || !clock.at || lastCheck.at >= clock.at) ? lastCheck : null;
      const clockKey = JSON.stringify([clock,failedCheck]);
      clockHistory.hidden = !clock && !failedCheck;
      if (clockKey !== lastClockKey) {
        clockBody.textContent = '';
        if (failedCheck) {
          const attempt = textNode('div'); attempt.className = 'sync-clock-attempt';
          note(attempt,m.clockAttempt,'sync-clock-label');
          note(attempt,m[failedCheck.code] || m.clockNotChecked,'sync-warning');
          attempt.appendChild(timeElement(failedCheck.at,lang)); clockBody.appendChild(attempt);
          if (clock) note(clockBody,m.clockCheck,'sync-clock-label');
        }
        if (clock) {
          note(clockBody,clockMessage(clock,m,lang),'sync-clock-message');
          const time = timeElement(clock.at,lang);
          if (time) clockBody.appendChild(time);
        }
        lastClockKey = clockKey;
      }
      dates.textContent = '';
      for (const key of ['lastAttempt','lastSuccess']) fact(dates,m[key],timeElement(history[key],lang),lang);
      if (clock) {
        if (clock.deviceTime) fact(dates,m.deviceTime,timeElement(clock.deviceTime,lang),lang);
        if (Number.isFinite(clock.offsetSeconds)) fact(dates,m.offset,clock.offsetSeconds.toLocaleString(lang,{maximumFractionDigits:1})+' '+m.seconds,lang);
        sensorFacts(dates,clock,m,lang);
      }
      clockDetail.hidden = !(clock && clock.status === 'clockUnverified'); clockDetail.textContent = clockDetail.hidden ? '' : m.readback;
    }
    function log(update) { return store(recordKey,{...load(recordKey,{}), ...update}); }
    function observeClock(reading) {
      if (!reading) return false;
      const measured = Number.isFinite(reading.offsetSeconds) && typeof reading.deviceTime === 'string' && sensorDate.test(reading.deviceTime);
      const warning = clockCodes.has(reading.clockWarning) ? reading.clockWarning : null;
      if (!measured && !warning) return false;
      const clock = {at:new Date().toISOString(), verified:measured && !warning};
      clockFields(reading,clock);
      if (warning) clock.status = warning;
      if (measured && !warning) clock.adjusted = reading.adjusted === true;
      log({clock});
      return clock;
    }
    function prettyChallenge(label, result) {
      if (!result) return '';
      const parts = [label, m[result.kind], `${m.hits} ${result.hits}/${result.target}`];
      const group = aggregate(result);
      parts.push(`${m.measured} ${group.measured}/${result.target}`);
      if (group.measured) parts.push(`${m.average} ${(group.sum/group.measured).toLocaleString(lang,{maximumFractionDigits:1})}`);
      if (Array.isArray(result.scores)) parts.push(`${m.scores} ${result.scores.map(n => n === null ? '—' : n).join(', ')}`);
      if (Number.isFinite(result.sessionScore)) parts.push(`${m.sessionScore} ${result.sessionScore}`);
      return parts.join(' · ');
    }
    function savedHistory() { const value = load(challengeKey, []); return Array.isArray(value) ? value : []; }
    function previous() { const history = savedHistory(); return history.find(result => result.at === selectedAt) || history[0]; }
    function renderChoices() {
      while (savedChoice.firstChild) savedChoice.removeChild(savedChoice.firstChild);
      for (const result of savedHistory()) {
        const option = textNode('option', new Date(result.at).toLocaleString(lang) + ' · ' + (m[result.kind] || m.unknown));
        option.value = result.at; savedChoice.appendChild(option);
      }
      const current = previous();
      if (current) { selectedAt = current.at; savedChoice.value = current.at; }
      savedChoice.hidden = !current;
    }
    savedChoice.addEventListener('change', () => { selectedAt = savedChoice.value; resultText.textContent = prettyChallenge(m.previous,previous()); comparisonText.textContent = savedPeer(previous()); });
    const share = button(m.share, () => { const result = previous(); if (result) copy(encodeResult(result),m.share); });
    function peerSummary(peer, original) {
      const parts = [m.other,m[peer.kind],`${m.measured} ${peer.measured}/${peer.target}`];
      if (peer.measured) parts.push(`${m.average} ${(peer.sum/peer.measured).toLocaleString(lang,{maximumFractionDigits:1})}`);
      if (original && peer.measured) {
        const local = aggregate(original);
        if (local.kind === peer.kind && local.target === peer.target && local.measured) {
          const diff = local.sum / local.measured - peer.sum / peer.measured;
          parts.push(`${m.difference} ${diff.toLocaleString(lang,{maximumFractionDigits:1})}`);
        }
      }
      return parts.join(' · ');
    }
    function savedPeer(original) {
      try { return original && original.peer ? peerSummary(decodeResult(original.peer),original) : ''; }
      catch (_) { return ''; }
    }
    const compare = button(m.compare, async () => {
      let peer;
      try { peer = decodeResult(otherCode.value); }
      catch (_) { say(m.invalid); return; }
      const original = previous();
      comparisonText.textContent = peerSummary(peer,original);
      if (!original) return;
      const updated = { ...original, peer:otherCode.value.trim() };
      try {
        const journal = journalChallenge(updated);
        if (journal) await journal;
        const local = store(challengeKey,savedHistory().map(item => item.at === original.at ? updated : item));
        if (!journal && !local) say(m.storage);
      } catch (_) { say(m.storage); }
    });
    comparison.appendChild(savedChoice); comparison.appendChild(resultText); comparison.appendChild(share); comparison.appendChild(otherCode); comparison.appendChild(compare); comparison.appendChild(comparisonText);
    async function copy(value, label = m.copy) {
      try { await root.navigator.clipboard.writeText(value); say(m.copied); }
      catch (_) { field.hidden = false; field.value = value; field.setAttribute('aria-label',label); field.focus(); field.select(); }
    }
    function refresh() {
      if (disposed) return;
      const spec = protocols.get(device);
      host.dataset.running = String(!!own);
      const retrying = !own && completed && completed.retry;
      for (const [action,b] of actions) {
        b.hidden = !spec || !spec.actions.includes(action) || (action === 'sync' && !!own);
        b.disabled = !!active || !mode;
      }
      actions.get('sync').textContent = retrying && completed.action === 'sync' ? m.retry : m.sync;
      actions.get('sync').className = retrying && completed.action !== 'sync' ? 'btn subtle sync-primary' : 'btn primary sync-primary';
      retry.hidden = !retrying || completed.action === 'sync';
      retry.textContent = retrying && completed.action === 'challenge' ? m.retryLive : m.retryClock;
      retry.disabled = !!active || !mode;
      stop.hidden = !own || own.finishing || own.controller.signal.aborted;
      releaseHint.hidden = !mode || (mode === 'native' && !(spec && spec.canDelete));
      clockPanel.hidden = extra.hidden = !!own;
      liveGroup.hidden = !!own || !(spec && spec.actions.includes('challenge'));
      comparison.hidden = device !== 'POP'; renderChoices(); share.disabled = !previous();
      resultText.textContent = prettyChallenge(m.previous, previous());
      if (previous() && previous().peer) comparisonText.textContent = savedPeer(previous());
      if (!own && !completed) display('idle',m[prefix+'Connect'],spec && mode ? m[prefix+'Steps'] : m.unavailable);
      renderHistory();
    }
    function cancel() {
      if (!own || own.finishing || own.controller.signal.aborted) return;
      own.controller.abort();
      display('stopping',m.stopping);
      stop.hidden = true;
    }
    async function start(action) {
      const spec = protocols.get(device);
      if (!spec || !mode || !spec.actions.includes(action)) { say(m.unavailable); return; }
      if (active) { say(m.busy); return; }
      const controller = new AbortController();
      const link = radio.create(device);
      const job = {action, controller, link, cleanup:null, started:new Date().toISOString(), stage:'pick',clockObserved:false,prior:observation(device)};
      const reports = action === 'sync' && typeof options.openSyncedSession === 'function'
        ? {ids:new Map(), complete:true, page:root.location && root.location.href} : null;
      let reportNotice;
      function recordClock(reading) {
        const observed = observeClock(reading);
        if (observed) { job.clockObserved = true; job.clock = observed; }
      }
      active = own = job;
      root.dispatchEvent(new CustomEvent('tennis-trace-radio-busy'));
      link.onInterrupt = () => { if (own === job) cancel(); };
      link.onStage = name => { if (name === 'connecting' && job.stage === 'pick') displayStage(job,name); };
      completed = null;
      feedback.hidden = true; feedback.textContent = ''; currentReport.textContent = '';
      field.hidden = true;
      historyPanel.open = clockHistory.open = extra.open = liveGroup.open = false;
      const challenge = { kind: kind.input.value, target: Number(target.input.value) };
      const removeConfirmed = mode === 'native' && link.native === true && spec.canDelete === true && action === 'sync';
      const attempt = {lastAttempt:job.started, phase:'pick'};
      if (action === 'sync') attempt.lastWorkoutAttempt = {at:job.started,code:'pending',stage:'pick',hasTransfer:false};
      log(attempt);
      refresh(); displayStage(job,'pick');
      if (!disposed && title.focus) title.focus({preventScroll:true});
      if (!disposed && current.scrollIntoView) current.scrollIntoView({block:'nearest'});
      let result, failure;
      try {
        await link.open(spec, controller.signal);
        if (controller.signal.aborted) throw radio.error('cancelled');
        displayStage(job,'connected');
        log({lastSuccess:new Date().toISOString(), phase:action});
        if (action === 'clock' || action === 'adjustClock') displayStage(job,'clock');
        const ctx = { ...ioFor(link, controller.signal, 90000), challenge, removeConfirmed,
          observeClock(reading) { if (own === job && !job.finishing && !controller.signal.aborted) recordClock(reading); },
          stage(name,detail) { job.hasStages = true; displayStage(job,name,detail); },
          progress(done,total,percent) {
            if (disposed || own !== job || controller.signal.aborted || job.finishing || !natural(done) || !natural(total) || done > total) return;
            if (action === 'challenge') {
              display('challenge',m[challenge.kind],m.hits+' '+done.toLocaleString(lang)+' / '+total.toLocaleString(lang));
            } else if (action === 'sync' && done < total && (Number.isFinite(percent) || !job.hasStages)) {
              displayStage(job,'transfer',{index:done+1,total,percent,detail:job.detail});
            }
          },
          save: async rows => {
            if (own !== job || job.finishing || controller.signal.aborted) throw radio.error('cancelled');
            if (job.stage !== 'save') displayStage(job,'save',{detail:'saveReceipt'});
            const receipt = await save(rows, options.ingest);
            if (reports) collectSyncReports(reports,rows,receipt,device,link.native);
            return receipt;
          },
          onFinish(callback) { if (callback !== null && typeof callback !== 'function') throw radio.error('protocol'); job.cleanup = callback; }
        };
        result = await spec.run(action,ctx) || {};
        if (controller.signal.aborted) {
          const cancelled = radio.error('cancelled');
          if (action === 'sync' && readWorkoutDirectory(result)) cancelled.counts = result;
          throw cancelled;
        }
        if (action === 'clock' || action === 'adjustClock' || (action === 'sync' && !job.clockObserved)) recordClock(result);
      } catch (reason) {
        failure = radio.translatedError(reason);
        if (!failure.stage && failure.counts && stages.has(failure.counts.stage)) failure.stage = failure.counts.stage;
        if (!failure.stage && stages.has(job.stage)) failure.stage = job.stage;
        if (!failure.detail && failure.stage === job.stage && stageDetails.has(job.detail)) failure.detail = job.detail;
      }
      finally {
        if (job.cleanup && device === 'POP') {
          if (controller.signal.aborted) display('stopping',m.stopping,m.restoring);
          else displayStage(job,'restore');
        }
        job.finishing = true;
        stop.hidden = true;
        if (job.cleanup) {
          const recovery = new AbortController();
          try { await radio.waitFor(job.cleanup(ioFor(link,recovery.signal,6000)), recovery.signal, 8000); }
          catch (_) {
            if (!failure) failure = radio.error('recovery');
            failure.counts = {...(failure.counts || result), recoveryUnconfirmed:true};
          }
          finally { recovery.abort(); }
        }
        if (controller.signal.aborted) display('stopping',m.stopping,m.closing);
        else display('shutdown',m.closing);
        try { await link.close(); } catch (_) {
          if (!failure && action === 'sync' && result && readWorkoutDirectory(result)) result.shutdownUnconfirmed = true;
          else if (!failure) failure = radio.error('disconnected');
        }
      }
      try {
        let challengeSummary;
        if (action === 'challenge' && !failure) {
          display('save',m.savingChallenge);
          try {
            if (!result.challengeResult) throw radio.error('verification');
            const value = challengeValue({...result.challengeResult,...challenge,started:job.started,at:new Date().toISOString()});
            const journal = journalChallenge(value);
            try { if (journal) await journal; } catch (_) { throw radio.error('storage'); }
            const local = store(challengeKey,[value,...savedHistory()]);
            if (!journal && !local) throw radio.error('storage');
            selectedAt = value.at;
            challengeSummary = prettyChallenge(m.done,value);
          } catch (reason) { failure = radio.error(reason && reason.code === 'storage' ? 'storage' : 'verification'); }
        }
        const stopped = {code:failure ? failure.code : 'done', at:new Date().toISOString(), action};
        if (failure && stages.has(failure.stage)) stopped.stage = failure.stage;
        if (failure && stageDetails.has(failure.detail)) stopped.detail = failure.detail;
        if (failure && failure.previous) stopped.previous = failure.previous;
        const update = {phase:stopped.code, lastStop:stopped};
        if (failure) update.lastError = stopped;
        if (failure && failure.counts && failure.counts.recoveryUnconfirmed) stopped.recoveryUnconfirmed = true;
        if (action === 'sync') {
          const counts = failure && failure.counts || result || {};
          const checked = readWorkoutDirectory(counts);
          const stage = failure && failure.stage || counts.stage;
          stopped.stage = stages.has(stage) ? stage : checked ? 'directory' : job.stage;
          const detail = failure && (failure.detail || counts.detail);
          if (stageDetails.has(detail)) stopped.detail = detail;
          const hasTransfer = checked || (!failure && !counts.clockWarning && countFields.some(key => natural(counts[key])));
          update.lastWorkoutAttempt = {...stopped,hasTransfer};
          if (!failure && !hasTransfer) update.lastWorkoutAttempt.code = 'unreported';
          if (hasTransfer) update.lastTransfer = workoutReceipt({at:stopped.at, stage:stopped.stage, detail:stopped.detail,
            counts:{...counts,cleanupRequested:removeConfirmed}, error:failure && failure.code, previous:stopped.previous});
          if (!failure && hasTransfer) update.lastWorkoutSuccess = stopped.at;
        }
        const historySaved = log(update);
        const clockAction = action === 'clock' || action === 'adjustClock';
        const warning = failure && (failure.clockWarning || failure.counts && failure.counts.clockWarning || (['clockUnknown','clockUnverified'].includes(failure.code) ? failure.code : null));
        if (!job.clockObserved && warning) recordClock({clockWarning:warning});
        if (!job.clockObserved && clockAction && job.stage === 'clock' && failure && failure.code === 'verification') {
          recordClock({clockWarning:'verification'});
        }
        if (clockAction) log({lastClockAttempt:{...stopped,code:!failure && !job.clockObserved ? 'unreported' : stopped.code,stage:job.stage,observed:job.clockObserved}});
        completed = {action,prior:job.prior,retry:!!failure};
        if (action === 'sync') {
          const attempt = update.lastWorkoutAttempt, counts = update.lastTransfer && update.lastTransfer.counts;
          const incomplete = attempt.code === 'unreported' || counts && (counts.partialRecordings > 0 || counts.unknownRemovals > 0 || counts.emptyTransfers > 0);
          const kept = counts && keptHeading(counts,device,m);
          if (incomplete || kept && (counts.unverifiedDeleted > 0 || counts.unverifiedCopies > 0)) completed.retry = true;
          const heading = failure && failure.code === 'cancelled' ? m.cancelledTitle : failure || incomplete ? m.incomplete : kept || m.completeSync;
          display(failure || incomplete ? 'incomplete' : kept ? 'retained' : 'complete',heading);
          showWorkouts(currentReport,{lastWorkoutAttempt:attempt,lastTransfer:update.lastTransfer},m,lang,device,true);
          if (reports && reports.complete && reports.ids.size && historySaved && !completed.retry && counts &&
              !counts.recoveryUnconfirmed && !counts.shutdownUnconfirmed && !result.storageUnconfirmed) {
            reportNotice = {device, changed:[...reports.ids.values()].some(entry => entry.changed), counts:{...counts}};
            if (job.clock) reportNotice.clock = {...job.clock};
          }
        } else if (clockAction) {
          const message = clockMessage(job.clock,m,lang);
          completed.retry = !!failure || !job.clockObserved || !!warning || !!(result && result.clockWarning);
          display(completed.retry ? 'incomplete' : 'complete',completed.retry ? m.clockFailure : m.sensorClock,message || (!failure ? m.clockNotChecked : ''));
          if (failure && message !== m[failure.code]) failureNotes(currentReport,stopped,m);
        } else if (failure) {
          display('incomplete',m.liveFailure);
          failureNotes(currentReport,stopped,m);
          if (stopped.recoveryUnconfirmed && failure.code !== 'recovery') note(currentReport,m.recovery,'sync-warning');
        } else {
          display('complete',m.challengeTitle,challengeSummary);
        }
        if (!failure && !completed.retry && !disposed && !controller.signal.aborted && !result.shutdownUnconfirmed &&
            !result.storageUnconfirmed && !result.recoveryUnconfirmed && typeof options.onConnectionUsed === 'function' &&
            (action === 'sync' && update.lastWorkoutSuccess || clockAction && job.clock && job.clock.verified)) {
          options.onConnectionUsed(device);
        }
      } finally {
        if (active === job) active = null;
        if (own === job) own = null;
        link.onInterrupt = link.onStage = null;
        refresh(); root.dispatchEvent(new CustomEvent('tennis-trace-radio-idle'));
      }
      if (reportNotice && !disposed && !active && !job.leftScreen && !controller.signal.aborted && host.isConnected &&
          !root.document.hidden && reports.page === (root.location && root.location.href)) {
        const ids = [...new Set(Array.from(reports.ids.values(),entry => entry.journalId))];
        try { await options.openSyncedSession(ids,reportNotice); }
        catch (_) { /* A host navigation failure does not change the recorded sync result. */ }
      }
    }
    for (const action of ['sync','clock','adjustClock','challenge']) {
      const b=button(m[action],()=>start(action)); actions.set(action,b);
      b.className=action==='sync'?'btn primary sync-primary':action==='challenge'?'btn subtle':'guide-link';
    }
    const stop=button(m.cancel,cancel); stop.className='btn subtle';
    const retry=button(m.retry,()=>{ if (completed) start(completed.action); }); retry.className='btn primary';
    controls.append(retry,actions.get('sync'),stop);
    clockHead.appendChild(actions.get('adjustClock')); clockPanel.append(clockHead,clockHistory);
    const showDiag=()=>{ if (typeof options.openDiagnostics==='function') options.openDiagnostics(); else copy(diagnostics(device,mode)); };
    const diag=button(m.diag,showDiag); diag.className='guide-link';
    extra.append(releaseHint,actions.get('clock'),diag);
    if (device === 'POP' && typeof options.openSupport === 'function') {
      const support = button(lang === 'ru' ? 'О поддержке POP' : lang === 'es' ? 'Acerca de POP' : 'About POP support',options.openSupport);
      support.className = 'guide-link'; extra.appendChild(support);
    }
    if (mode) extra.appendChild(textNode('p',m[mode]));
    extra.append(dates,clockDetail);
    liveGroup.append(liveSetup,actions.get('challenge'),comparison);
    host.append(current,historyPanel,clockPanel,liveGroup,extra,feedback,field);
    element.appendChild(host);
    const onReady = () => refresh();
    root.addEventListener('tennis-trace-transport-ready',onReady);
    root.addEventListener('tennis-trace-radio-idle',refresh);
    const leaveScreen = () => { if (own) own.leftScreen = true; cancel(); };
    root.addEventListener('pagehide',leaveScreen);
    const onVisibility = () => { if (root.document.hidden && own && (own.link.connected || own.finishing)) leaveScreen(); };
    root.document.addEventListener('visibilitychange',onVisibility);
    const observer = typeof MutationObserver === 'function' ? new MutationObserver(() => { if (!host.isConnected) dispose(); }) : null;
    if (observer && root.document.documentElement) observer.observe(root.document.documentElement,{childList:true,subtree:true});
    function dispose() {
      if (disposed) return;
      disposed = true; cancel();
      if (observer) observer.disconnect();
      root.removeEventListener('tennis-trace-transport-ready',onReady);
      root.removeEventListener('tennis-trace-radio-idle',refresh);
      root.removeEventListener('pagehide',leaveScreen);
      root.document.removeEventListener('visibilitychange',onVisibility);
      if (host.parentNode) host.parentNode.removeChild(host);
      mounts.delete(element);
    }
    mounts.set(element,dispose); refresh(); return dispose;
  }
  function register(device, spec) {
    if (!['PLAY','POP'].includes(device) || !spec || typeof spec.run !== 'function' || !Array.isArray(spec.actions)) throw radio.error('protocol');
    protocols.set(device,spec); root.dispatchEvent(new CustomEvent('tennis-trace-transport-ready'));
  }
  root.TennisTraceTransport = { mount, register, observation, appendReportFacts, unmount(element) { if (mounts.has(element)) mounts.get(element)(); } };
  root.dispatchEvent(new CustomEvent('tennis-trace-transport-ready'));
})(typeof globalThis === 'undefined' ? window : globalThis);
