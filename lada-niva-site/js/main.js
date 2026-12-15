(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var siteNav = document.querySelector('[data-site-nav]');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('is-open');
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Home Page: Interactive Terrain Switcher
     ------------------------------------------------------------------------ */
  var terrainData = {
    snow: {
      title: 'Снежная целина и перемёты',
      desc: 'Постоянный полный привод равномерно распределяет тягу между осями с первой секунды движения, а снаряжённая масса от 1285 кг у Legend позволяет машине меньше проваливаться в рыхлый снег.',
      img: 'assets/images/hero-niva.jpg',
      alt: 'LADA Niva Legend движется по заснеженной таёжной дороге на рассвете',
      clearance: '200–240 мм',
      drive: 'Постоянный 4WD',
      mode: 'Блокировка + понижайка'
    },
    mud: {
      title: 'Размытая колея и грунт',
      desc: 'Углы въезда 40–42° и короткая база 2200 мм помогают заезжать на крутые кромки колеи, не цепляя бамперами, а блокировка межосевого дифференциала исключает потерю тяги при пробуксовке одной оси.',
      img: 'assets/images/niva-mud.jpg',
      alt: 'Классическая LADA Niva преодолевает глубокую лесную колею с грязью',
      clearance: 'Углы 40–42° / 37–40°',
      drive: 'База 2200 мм',
      mode: 'Межосевая блокировка'
    },
    mountain: {
      title: 'Затяжные горные подъёмы',
      desc: 'Механическая раздаточная коробка с понижающей передачей увеличивает тягу на колёсах на крутых участках без риска перегрева фрикционных муфт, как у многих городских кроссоверов.',
      img: 'assets/images/niva-expedition.jpg',
      alt: 'Экспедиционная ВАЗ-2121 Niva на горном заснеженном перевале',
      clearance: 'Высота 5300 м (Эверест)',
      drive: '5МТ + раздатка',
      mode: 'Пониженный ряд'
    },
    city: {
      title: 'Зимний двор и нечищеный город',
      desc: 'Компактная длина 3640–3740 мм (у Legend) облегчает парковку в тесных дворах, а просвет от 200 мм и высокий профиль шин позволяют спокойно переезжать снежные брустверы.',
      img: 'assets/images/niva-travel.jpg',
      alt: 'Пятидверная LADA Niva Travel на зимней и пригородной дороге',
      clearance: 'Длина от 3640 мм',
      drive: '200–220 мм просвет',
      mode: 'Постоянный 4WD'
    }
  };

  var terrainTabs = document.querySelectorAll('[data-terrain-tab]');
  if (terrainTabs.length) {
    var tTitle = document.getElementById('terrain-title');
    var tDesc = document.getElementById('terrain-desc');
    var tImg = document.getElementById('terrain-img');
    var tClearance = document.getElementById('terrain-clearance');
    var tDrive = document.getElementById('terrain-drive');
    var tMode = document.getElementById('terrain-mode');

    var activateTerrain = function (tab) {
      var key = tab.getAttribute('data-terrain-tab');
      var item = terrainData[key];
      if (!item) return;

      terrainTabs.forEach(function (btn) {
        btn.setAttribute('aria-selected', String(btn === tab));
      });

      if (tTitle) tTitle.textContent = item.title;
      if (tDesc) tDesc.textContent = item.desc;
      if (tImg) {
        tImg.setAttribute('src', item.img);
        tImg.setAttribute('alt', item.alt);
      }
      if (tClearance) tClearance.textContent = item.clearance;
      if (tDrive) tDrive.textContent = item.drive;
      if (tMode) tMode.textContent = item.mode;
    };

    terrainTabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTerrain(tab);
      });

      tab.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          var dir = event.key === 'ArrowRight' ? 1 : -1;
          var next = (index + dir + terrainTabs.length) % terrainTabs.length;
          terrainTabs[next].focus();
          activateTerrain(terrainTabs[next]);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Capability Page: Interactive 4x4 Drivetrain Diagram
     ------------------------------------------------------------------------ */
  var driveModes = {
    fulltime: {
      title: 'Постоянный полный привод (4×4)',
      text: 'Крутящий момент от двигателя через 5-ступенчатую КПП и раздаточную коробку постоянно передаётся на все четыре колеса. Межосевой дифференциал позволяет осям вращаться с разной скоростью в поворотах на асфальте — без жёсткой нагрузки на трансмиссию.',
      nodes: ['node-engine', 'node-gearbox', 'node-transfer', 'node-front-diff', 'node-rear-diff'],
      lines: ['line-front', 'line-rear']
    },
    lock: {
      title: 'Блокировка межосевого дифференциала',
      text: 'Рычаг блокировки жёстко связывает передний и задний карданные валы. Даже если одна ось потеряла сцепление на льду или в грязи, вторая гарантированно получает крутящий момент. Используется на скользком покрытии и бездорожье.',
      nodes: ['node-transfer', 'node-lock'],
      lines: ['line-front', 'line-rear']
    },
    lowrange: {
      title: 'Понижающая передача + (Bronto: самоблоки осей)',
      text: 'Второй рычаг раздаточной коробки включает пониженный ряд: растёт тяга на колёсах и снижается минимальная скорость движения. В версии Niva Bronto дополнительно установлены главная пара 4,1 и винтовые самоблокирующиеся дифференциалы в переднем и заднем редукторах.',
      nodes: ['node-gearbox', 'node-transfer', 'node-front-diff', 'node-rear-diff'],
      lines: ['line-front', 'line-rear']
    }
  };

  var driveBtns = document.querySelectorAll('[data-drive-mode]');
  if (driveBtns.length) {
    var dTitle = document.getElementById('drive-mode-title');
    var dText = document.getElementById('drive-mode-text');
    var allNodes = document.querySelectorAll('.svg-node');
    var allLines = document.querySelectorAll('.svg-line');

    var setDriveMode = function (btn) {
      var modeKey = btn.getAttribute('data-drive-mode');
      var cfg = driveModes[modeKey];
      if (!cfg) return;

      driveBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });

      allNodes.forEach(function (el) { el.classList.remove('is-highlighted'); });
      allLines.forEach(function (el) { el.classList.remove('is-highlighted'); });

      cfg.nodes.forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.classList.add('is-highlighted');
      });
      cfg.lines.forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.classList.add('is-highlighted');
      });

      if (dTitle) dTitle.textContent = cfg.title;
      if (dText) dText.textContent = cfg.text;
    };

    driveBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setDriveMode(btn);
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Models Page: 3-Question Quiz & Diff Table Filter
     ------------------------------------------------------------------------ */
  var quizForm = document.getElementById('niva-quiz');
  if (quizForm) {
    var quizResult = document.getElementById('quiz-result');
    var recommendations = {
      bronto: {
        name: 'LADA Niva Bronto',
        reason: 'Для тяжёлого бездорожья, глубокой колеи и каменистых маршрутов. Увеличенный до 240 мм клиренс, главная пара 4,1, усиленная подвеска и заводские винтовые самоблоки на обеих осях.'
      },
      travel: {
        name: 'LADA Niva Travel',
        reason: 'Оптимальна для семьи, трассы и частых поездок за город. Пятидверный кузов, база 2450 мм, багажник 320 / 650 л, клиренс 220 мм и мотор 1.8 л (90 л.с.) при сохранении постоянного 4WD и понижайки.'
      },
      legend: {
        name: 'LADA Niva Legend',
        reason: 'Эталонная компактность и минимальный вес 1285 кг. Длина от 3640 мм, просвет 200 мм и классическая механика — удобно и в тесном городе, и на узких лесных просеках.'
      }
    };

    quizForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = new FormData(quizForm);
      var terrain = data.get('terrain') || 'mixed';
      var body = data.get('body') || 'compact';
      var locks = data.get('locks') || 'no';

      var pick = 'legend';
      if (locks === 'yes' || terrain === 'extreme') {
        pick = 'bronto';
      } else if (body === 'five_doors' || terrain === 'highway') {
        pick = 'travel';
      }

      var rec = recommendations[pick];
      if (quizResult && rec) {
        quizResult.hidden = false;
        quizResult.innerHTML =
          '<p class="section__eyebrow" style="color:#E07A48;margin-bottom:6px;">Рекомендация по вашим ответам</p>' +
          '<h3 class="card__title" style="margin-bottom:8px;">' + rec.name + '</h3>' +
          '<p style="margin:0 0 14px;color:#C2C9C4;">' + rec.reason + '</p>' +
          '<a class="btn btn--primary" href="#model-' + pick + '">Перейти к характеристикам</a>';
      }
    });
  }

  var diffToggle = document.getElementById('toggle-diff-only');
  if (diffToggle) {
    diffToggle.addEventListener('click', function () {
      var onlyDiff = diffToggle.getAttribute('aria-pressed') === 'true';
      var nextState = !onlyDiff;
      diffToggle.setAttribute('aria-pressed', String(nextState));
      diffToggle.textContent = nextState ? 'Показать все параметры' : 'Показать только отличия';

      document.querySelectorAll('[data-same-row]').forEach(function (row) {
        row.classList.toggle('is-hidden', nextState);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Ownership Page: Fuel Cost Estimator & FAQ Accordion
     ------------------------------------------------------------------------ */
  var calcForm = document.getElementById('fuel-calculator');
  if (calcForm) {
    var kmInput = document.getElementById('calc-km');
    var rateInput = document.getElementById('calc-rate');
    var priceInput = document.getElementById('calc-price');
    var outLiters = document.getElementById('calc-out-liters');
    var outYear = document.getElementById('calc-out-year');
    var outMonth = document.getElementById('calc-out-month');

    var updateCalc = function () {
      var km = Math.max(1000, Number(kmInput.value) || 12000);
      var rate = Math.max(5, Number(rateInput.value) || 9.9);
      var price = Math.max(1, Number(priceInput.value) || 58);

      var liters = (km / 100) * rate;
      var yearSum = Math.round(liters * price);
      var monthSum = Math.round(yearSum / 12);

      if (outLiters) outLiters.textContent = Math.round(liters).toLocaleString('ru-RU') + ' л';
      if (outYear) outYear.textContent = yearSum.toLocaleString('ru-RU') + ' ₽';
      if (outMonth) outMonth.textContent = monthSum.toLocaleString('ru-RU') + ' ₽';
    };

    [kmInput, rateInput, priceInput].forEach(function (inp) {
      if (inp) inp.addEventListener('input', updateCalc);
    });
    updateCalc();
  }

  var accordionTriggers = document.querySelectorAll('.accordion__trigger');
  accordionTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var expanded = trigger.getAttribute('aria-expanded') === 'true';
      var panelId = trigger.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      var icon = trigger.querySelector('.accordion__icon');

      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
      if (icon) icon.textContent = expanded ? '+' : '−';
    });
  });

  /* ------------------------------------------------------------------------
     6. Stories Page: Filterable Scenarios
     ------------------------------------------------------------------------ */
  var filterBtns = document.querySelectorAll('[data-story-filter]');
  if (filterBtns.length) {
    var storyCards = document.querySelectorAll('[data-story-category]');
    var storyCount = document.getElementById('story-count');

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-story-filter');
        filterBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });

        var visible = 0;
        storyCards.forEach(function (card) {
          var match = cat === 'all' || card.getAttribute('data-story-category') === cat;
          card.hidden = !match;
          if (match) visible += 1;
        });

        if (storyCount) {
          storyCount.textContent = 'Показано сценариев: ' + visible;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Test Drive Page: Accessible Form Validation & Checklist Persistence
     ------------------------------------------------------------------------ */
  var tdForm = document.getElementById('testdrive-form');
  if (tdForm) {
    var tdStatus = document.getElementById('td-status');

    var setFieldError = function (fieldId, message) {
      var input = document.getElementById(fieldId);
      var err = document.getElementById(fieldId + '-error');
      if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (err) err.textContent = message || '';
    };

    tdForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var nameEl = document.getElementById('td-name');
      var phoneEl = document.getElementById('td-phone');
      var modelEl = document.getElementById('td-model');
      var routeEl = document.getElementById('td-route');

      var hasError = false;
      var nameVal = nameEl ? nameEl.value.trim() : '';
      var phoneVal = phoneEl ? phoneEl.value.trim() : '';

      if (nameVal.length < 2) {
        setFieldError('td-name', 'Укажите имя (не менее 2 символов).');
        hasError = true;
      } else {
        setFieldError('td-name', '');
      }

      if (phoneVal.replace(/\D/g, '').length < 10) {
        setFieldError('td-phone', 'Введите корректный номер телефона (минимум 10 цифр).');
        hasError = true;
      } else {
        setFieldError('td-phone', '');
      }

      if (hasError) {
        var firstInvalid = tdForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (tdStatus) {
        tdStatus.hidden = false;
        tdStatus.className = 'notice notice--success';
        tdStatus.innerHTML =
          '<strong>Заявка сформирована (демо-режим статического сайта):</strong> ' +
          nameVal + ', вы выбрали <strong>' + (modelEl ? modelEl.value : 'LADA Niva') + '</strong> ' +
          'со сценарием «' + (routeEl ? routeEl.value : 'Смешанный маршрут') + '». ' +
          'Для реальной записи на тест-драйв обратитесь к официальному дилеру через <code>lada.ru</code>.';
      }
    });
  }

  var checklistInputs = document.querySelectorAll('[data-checklist-id]');
  if (checklistInputs.length) {
    var storageKey = 'niva-testdrive-checklist';
    var saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    } catch (e) {
      saved = {};
    }

    var progressEl = document.getElementById('checklist-progress');
    var updateChecklistProgress = function () {
      var checked = 0;
      checklistInputs.forEach(function (cb) {
        if (cb.checked) checked += 1;
      });
      if (progressEl) {
        progressEl.textContent = 'Отмечено пунктов: ' + checked + ' из ' + checklistInputs.length;
      }
    };

    checklistInputs.forEach(function (cb) {
      var id = cb.getAttribute('data-checklist-id');
      if (saved[id]) cb.checked = true;

      cb.addEventListener('change', function () {
        saved[id] = cb.checked;
        try {
          localStorage.setItem(storageKey, JSON.stringify(saved));
        } catch (e) {
          /* ignore storage restrictions */
        }
        updateChecklistProgress();
      });
    });

    updateChecklistProgress();
  }
})();
