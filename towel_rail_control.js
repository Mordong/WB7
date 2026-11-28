// Переменные для хранения состояния устройств
var DEV_PUMP = "wb-mr6c_157/K4"; // Устройство насоса
var DEV_L1 = "wb-mdm3_79/K1"; // Свет 1
var DEV_L2 = "wb-mdm3_79/K2"; // Свет 2
var timer = null; // Таймер для отключения насоса
var timeout = 120 * 60 * 1000; // 2 часа в миллисекундах

// Функция для выключения устройства DEV_PUMP
function turnOffPump() {
  dev[DEV_PUMP] = false; // Отключаем насос
  if (timer !== null) {
    clearTimeout(timer); // Сбрасываем таймер
    timer = null;
  }
}

// Функция для включения устройства DEV_PUMP
function turnOnPump() {
  if (dev[DEV_PUMP] === false) { // Проверяем, выключен ли насос
    dev[DEV_PUMP] = true; // Включаем насос
    // Устанавливаем таймер на отключение через [timeout]
    timer = setTimeout(turnOffPump, timeout);
  }
}

// Правило для включения насоса по расписанию с 5:00 до 9:00
defineRule("MorningPumpControl", {
  when: cron("0 * 5-9 * * *"), // Проверяем каждую минуту с 5:00 до 9:00
  then: function() {
    // Если одно из устройств DEV_L1 или DEV_L2 включено, включаем насос
    if ((dev[DEV_L1] === true || dev[DEV_L2] === true) && dev[DEV_PUMP] === false) {
      turnOnPump();
    }
  }
});

// Подписываемся на изменения состояния устройства DEV_PUMP
defineRule("PumpChange", {
  whenChanged: DEV_PUMP,
  then: function() {
    if (dev[DEV_PUMP] === false) {
      // Если насос выключен, сбрасываем таймер
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
    } else {
      // Если насос включен, устанавливаем таймер
      if (timer === null) {
        timer = setTimeout(turnOffPump, timeout);
      }
    }
  }
});
