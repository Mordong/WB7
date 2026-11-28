// ===== Вентиляция санузла =====
var DEV_FAN        = "wb-mr6c_48/K5";
var DEV_L1         = "wb-mdm3_79/K1";
var DEV_L2         = "wb-mdm3_79/K2";
var DEV_SENSOR_HUM = "wb-msw-v4_160/Humidity";
var DEV_SENSOR_VOC = "wb-msw-v4_160/Air Quality";

// Пороги с гистерезисом
var HUM_ON  = 45;
var HUM_OFF = 25;
var VOC_ON  = 600;
var VOC_OFF = 450;

var OFF_DELAY_MS = 5 * 60 * 1000;
var offTimer = null;

// Флаг ручного включения кнопкой
var manualOn = false;

function isLightOn() {
  return dev[DEV_L1] === true || dev[DEV_L2] === true;
}

function airDirty() {
  var h = dev[DEV_SENSOR_HUM];
  var v = dev[DEV_SENSOR_VOC];
  var humHigh = (typeof h === "number") && h >= HUM_ON;
  var vocHigh = (typeof v === "number") && v >= VOC_ON;
  return humHigh || vocHigh;
}

function airClean() {
  var h = dev[DEV_SENSOR_HUM];
  var v = dev[DEV_SENSOR_VOC];
  var humOk = (typeof h !== "number") || h < HUM_OFF;
  var vocOk = (typeof v !== "number") || v < VOC_OFF;
  return humOk && vocOk;
}

function cancelOffTimer() {
  if (offTimer !== null) {
    clearTimeout(offTimer);
    offTimer = null;
  }
}

function scheduleOff() {
  cancelOffTimer();
  offTimer = setTimeout(function () {
    offTimer = null;
    manualOn = false;
    if (dev[DEV_FAN] !== false) {
      dev[DEV_FAN] = false;
    }
  }, OFF_DELAY_MS);
}

function setFan(state) {
  if (dev[DEV_FAN] !== state) {
    dev[DEV_FAN] = state;
  }
}

// Реакция на ручное нажатие кнопки вентилятора
defineRule("FanManualButton", {
  whenChanged: DEV_FAN,
  then: function (newValue, devName, cellName) {
    // Игнорируем изменения, сделанные самой автоматикой,
    // реагируем только на «внешнее» переключение
    if (newValue === true) {
      manualOn = true;
      // Свет уже погас — сразу запускаем таймер выключения
      if (!isLightOn()) {
        scheduleOff();
      } else {
        // Свет горит — таймер не нужен, держим вентилятор
        cancelOffTimer();
      }
    } else {
      // Ручное выключение кнопкой — сбрасываем всё
      manualOn = false;
      cancelOffTimer();
    }
  }
});

function controlFan() {
  if (isLightOn()) {
    // Свет горит:
    // — если вентилятор был включён кнопкой, автоматика его не трогает
    // — иначе управляем по датчикам
    cancelOffTimer();
    if (!manualOn) {
      if (airDirty()) {
        setFan(true);
      } else if (airClean() && dev[DEV_FAN] === true) {
        setFan(false);
      }
    }
  } else {
    // Свет погас: если вентилятор работает — запускаем отсчёт 5 минут
    if (dev[DEV_FAN] === true && offTimer === null) {
      scheduleOff();
    }
  }
}

defineRule("FanLightChange", {
  whenChanged: [DEV_L1, DEV_L2],
  then: controlFan
});

defineRule("FanHumidityChange", {
  whenChanged: DEV_SENSOR_HUM,
  then: controlFan
});

defineRule("FanVOCChange", {
  whenChanged: DEV_SENSOR_VOC,
  then: controlFan
});

// Стартовая проверка
setTimeout(controlFan, 1000);
