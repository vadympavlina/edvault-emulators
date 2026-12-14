// Small, isolated interactions. No emulator boot, accounts or stored projects.
const showPreview = (() => {
  const dialog = document.getElementById('preview');
  const panel = () => dialog.querySelector('.demo-space');
  const get = selector => dialog.querySelector(selector);

  function windows() {
    const folders = [
      ['Документи', 'План уроку.txt', '1. Створити папку.\n2. Додати нотатки.\n3. Зберегти роботу.'],
      ['Зображення', 'Озеро.svg', ''],
      ['Завантаження', 'Завдання.txt', 'Знайди зображення озера й установи його як тло робочого столу.']
    ];
    const desk = panel();
    desk.className = 'demo-space desktop-demo';
    desk.style.removeProperty('background-image');
    desk.innerHTML = `
      <button class="desktop-folder"><i class="folder"></i>Провідник</button>
      <div class="explorer">
        <div class="titlebar"><i class="folder"></i>Провідник<button aria-label="Закрити Провідник">×</button></div>
        <div class="trail"><button aria-label="Назад">←</button><span></span></div>
        <div class="files"></div>
      </div>
      <div class="taskbar"><i></i><button aria-label="Відкрити Провідник"><i class="folder"></i></button></div>`;
    const win = get('.explorer'), files = get('.files'), back = get('.trail button');
    function home() {
      win.hidden = false;
      back.disabled = true;
      get('.trail span').textContent = 'Цей ПК';
      files.innerHTML = folders.map(([title])=>'<button><i class="folder"></i>'+title+'</button>').join('');
      Array.from(files.children).forEach((el,i)=>el.onclick=()=>openFolder(i));
    }
    function openFolder(i) {
      const [title,name,text] = folders[i];
      back.disabled = false;
      back.onclick = home;
      get('.trail span').textContent = 'Цей ПК   /   '+title;
      files.innerHTML = '<button><i class="page-icon"></i>'+name+'</button>';
      files.firstChild.onclick = () => {
        back.onclick = ()=>openFolder(i);
        get('.trail span').textContent = name;
        if (text) {
          files.innerHTML = '<p></p>';
          files.firstChild.textContent = text;
        } else {
          files.innerHTML = '<div class="lake"><img alt="Гірське озеро" src="bloggeremu/coast.svg"><button>Зробити тлом</button></div>';
          get('.lake button').onclick = () => {
            desk.style.backgroundImage = 'url("bloggeremu/coast.svg")';
            win.hidden = true;
          };
        }
      };
    }
    get('.titlebar button').onclick = ()=>win.hidden=true;
    get('.desktop-folder').onclick = get('.taskbar button').onclick = home;
    home();
  }

  function blogger() {
    const box = panel();
    box.className = 'demo-space blogger-demo';
    box.innerHTML = `
      <div class="phone">
        <div class="profile"><i></i>Мій фотоблог</div>
        <div class="landscape"></div>
        <div class="post"><button aria-label="Вподобати" aria-pressed="false">♡</button><span>12</span><p></p></div>
      </div>
      <div class="editor"><h3>Новий допис</h3>
        <div class="lighting"><button>День</button><button>Захід</button><button>Ніч</button></div>
        <textarea aria-label="Підпис" maxlength="90" rows="3">Вечір біля озера</textarea>
        <button class="primary">Показати у стрічці</button>
        <small role="status">Допис побачиш лише ти.</small>
      </div>`;
    const caption = get('textarea'), photo = get('.landscape'), like = get('.post button');
    const status = get('.editor small'), share = get('.editor .primary');
    const lights = Array.from(dialog.querySelectorAll('.lighting button'));
    function draft() {
      get('.post p').textContent = caption.value;
      like.disabled = true;
      like.textContent = '♡';
      like.setAttribute('aria-pressed','false');
      get('.post span').textContent = '12';
      status.textContent = 'Допис побачиш лише ти.';
      share.disabled = !caption.value.trim();
    }
    lights.forEach((btn,i)=>btn.onclick=()=>{
      lights.forEach(b=>b.setAttribute('aria-pressed',b===btn));
      photo.style.backgroundImage='url("bloggeremu/coast.svg'+['#day','','#night'][i]+'")';
      draft();
    });
    lights[1].click();
    caption.oninput = draft;
    share.onclick = () => {
      status.textContent = 'Допис у демострічці. Натисни сердечко під фото!';
      share.disabled = true;
      like.disabled = false;
      like.focus({preventScroll:true});
    };
    like.onclick = () => {
      const on = like.getAttribute('aria-pressed') !== 'true';
      like.setAttribute('aria-pressed',on);
      like.textContent = on?'♥':'♡';
      get('.post span').textContent = on?'13':'12';
    };
  }

  function startup() {
    const box = panel();
    box.className = 'demo-space cafe-demo';
    box.innerHTML = `
      <div class="store">
       <div class="shop"><div>Какао</div><i></i><b></b></div>
       <div class="stats"><div>Продано<strong></strong></div><div>Виторг<strong></strong></div><div>Прибуток<strong></strong></div></div>
      </div>
      <div class="pricing"><div>Ціна за чашку <output for="cost"></output></div>
        <input id="cost" type="range" min="20" max="80" step="5" value="40" aria-label="Ціна за чашку">
        <small>Витрати на чашку — 15 ₴, оренда за день — 300 ₴. У цій демоверсії вища ціна зменшує попит.</small>
        <p role="status"></p>
      </div>`;
    const input = get('#cost'), stats = dialog.querySelectorAll('.stats strong');
    input.oninput = () => {
      const price = Number(input.value);
      const cups = 85-price, profit = (price-15)*cups-300;
      get('output').textContent = price+' ₴';
      stats[0].textContent = cups+' чашок';
      stats[1].textContent = cups*price+' ₴';
      stats[2].textContent = profit+' ₴';
      stats[2].style.color = profit<0?'#b72245':'#086453';
      get('.pricing p').textContent = price===50?'Найвищий прибуток у цьому прикладі!':
        price<50?'Спробуй підняти ціну. Як зміниться прибуток?':'Зменш ціну й перевір, чи вистачить нових покупців.';
    };
    input.oninput();
  }

  const demos = {
    windows: [windows,'Відкрий «Зображення», вибери файл озера й зміни тло.'],
    blogger: [blogger,'Вибери освітлення, додай підпис і спробуй опублікувати допис.'],
    startup: [startup,'Керуй кав’ярнею. Знайди ціну з найбільшим прибутком за день.']
  };
  dialog.onclick = e=>{ if(e.target===dialog) dialog.close(); };
  dialog.onclose = ()=>dialog.replaceChildren();
  return item => {
    const [render,hint] = demos[item.id];
    dialog.innerHTML = `<div class="preview-inner">
      <div class="demo-head"><div><small>Інтерактивне прев’ю</small><h2 id="demo-title"></h2></div>
        <button autofocus aria-label="Закрити прев’ю">×</button></div>
      <p class="intro"></p><div class="demo-space"></div>
      <div class="demo-end"><button>Спробувати знову</button><a class="primary">Запустити емулятор ↗</a></div>
      </div>`;
    get('h2').textContent = item.name;
    get('.intro').textContent = hint;
    get('.demo-head button').onclick = ()=>dialog.close();
    get('.demo-end a').href = item.url;
    get('.demo-end button').onclick = render;
    render();
    dialog.showModal();
    dialog.scrollTop = 0;
  };
})();
