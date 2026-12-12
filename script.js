
/**
 * Takwaa Bazar — Complete Frontend JavaScript
 * Google Sheets Order Receiver
 */

// ==================================================
// PRODUCT CONFIGURATION
// All prices are for 1 KG
// ==================================================

const PRODUCTS = {
  chocolate: {
    name: 'চকলেট / বীজ গুড়',
    price: 500
  },
  foil: {
    name: 'ফয়েল পাটালি গুড়',
    price: 450
  },
  danadar: {
    name: 'দানাদার গুড়',
    price: 420
  },
  jhola: {
    name: 'ঝোলা গুড়',
    price: 400
  },
  round: {
    name: 'গোল পাটালি',
    price: 400
  }
};

const comboCheck = document.getElementById('comboCheck');

const qtySelects = [
  ...document.querySelectorAll('[data-qty]')
];

const areaSelect = document.getElementById('area');


// ==================================================
// FORMAT HELPERS
// ==================================================

const fmt = n =>
  '৳' + Number(n).toLocaleString('en-US');

const bn = n =>
  Number(n).toLocaleString('bn-BD', {
    maximumFractionDigits: 1
  });


// ==================================================
// GET ORDER
// ==================================================

function getOrder() {

  // Special combo
  if (comboCheck.checked) {

    return {
      items: [{
        name: 'স্পেশাল কম্বো (৫ ধরনের গুড় × ৫০০ গ্রাম)',
        qty: 2.5,
        price: 950,
        line: 950
      }],
      subtotal: 950,
      combo: true
    };

  }

  const items = [];
  let subtotal = 0;

  qtySelects.forEach(s => {

    const qty = Number(s.value);

    if (qty > 0) {

      const product = PRODUCTS[s.dataset.qty];

      if (!product) return;

      // Product price is for 1 KG
      const line = product.price * qty;

      items.push({
        name: product.name,
        qty: qty,
        price: product.price,
        line: line
      });

      subtotal += line;

    }

  });

  return {
    items,
    subtotal,
    combo: false
  };

}


// ==================================================
// RENDER ORDER SUMMARY
// ==================================================

function renderSummary() {

  const order = getOrder();

  const area = areaSelect.value;

  const delivery = order.items.length
    ? (
        order.combo && area === 'khulna'
          ? 0
          : area === 'khulna'
            ? 50
            : area === 'outside'
              ? 120
              : 0
      )
    : 0;


  // Selected products

  document.getElementById('summaryItems').innerHTML =
    order.items.length
      ? order.items.map(i => `
          <div class="summary-item">
            <span>${i.name} · ${bn(i.qty)} কেজি</span>
            <b>${fmt(i.line)}</b>
          </div>
        `).join('')
      : '<p class="empty-cart">এখনো কোনো পণ্য নির্বাচন করা হয়নি।</p>';


  // Subtotal

  document.getElementById('subtotal').textContent =
    fmt(order.subtotal);


  // Delivery charge

  document.getElementById('delivery').textContent =
    order.items.length
      ? (
          area
            ? delivery === 0
              ? 'ফ্রি'
              : fmt(delivery)
            : 'এলাকা নির্বাচন করুন'
        )
      : fmt(0);


  // Total

  document.getElementById('total').textContent =
    fmt(order.subtotal + delivery);


  // Delivery hint

  document.getElementById('deliveryHint').textContent =
    order.combo && area === 'khulna'
      ? 'দারুণ! খুলনা সিটিতে কম্বো অর্ডারে ডেলিভারি ফ্রি।'
      : area === 'khulna'
        ? 'খুলনা সিটির ডেলিভারি চার্জ ৳৫০।'
        : area === 'outside'
          ? 'খুলনার বাইরের ডেলিভারি চার্জ ৳১২০।'
          : 'ডেলিভারি চার্জ জানতে আপনার এলাকা নির্বাচন করুন।';


  return {
    ...order,
    delivery,
    total: order.subtotal + delivery,
    area
  };

}


// ==================================================
// CHOOSE PRODUCT
// ==================================================

function chooseProduct(key) {

  comboCheck.checked = false;

  const s = document.querySelector(
    `[data-qty="${key}"]`
  );

  if (s) {
    s.value = '0.5';
  }

  renderSummary();

  document.getElementById('order').scrollIntoView({
    behavior: 'smooth'
  });

}


// ==================================================
// PRODUCT BUTTON EVENTS
// ==================================================

document.querySelectorAll('.add-btn').forEach(b => {

  b.addEventListener('click', () => {

    chooseProduct(b.dataset.product);

  });

});


// ==================================================
// COMBO BUTTON
// ==================================================

document.querySelector('[data-combo]').addEventListener('click', () => {

  comboCheck.checked = true;

  qtySelects.forEach(s => {
    s.value = '0';
  });

  renderSummary();

});


// ==================================================
// COMBO CHECKBOX
// ==================================================

comboCheck.addEventListener('change', () => {

  if (comboCheck.checked) {

    qtySelects.forEach(s => {
      s.value = '0';
    });

  }

  renderSummary();

});


// ==================================================
// QUANTITY CHANGE
// ==================================================

qtySelects.forEach(s => {

  s.addEventListener('change', () => {

    if (Number(s.value) > 0) {
      comboCheck.checked = false;
    }

    renderSummary();

  });

});


// ==================================================
// DELIVERY AREA CHANGE
// ==================================================

areaSelect.addEventListener('change', renderSummary);


// ==================================================
// FOOTER YEAR
// ==================================================

document.getElementById('year').textContent =
  new Date().getFullYear();


// ==================================================
// GOOGLE SHEETS CONFIGURATION
// ==================================================

const GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbyCNES9JYWcBfhyyibOZPXMVXbqsANiyZlj6ZRTe38eG85rB1sAocL22lM7Fy_JO0pS/exec';


// ==================================================
// GOOGLE SHEETS ORDER SUBMISSION
// ==================================================

function submitOrderToGoogleSheets(payload) {

  return new Promise((resolve, reject) => {

    if (!GOOGLE_SCRIPT_URL) {

      reject(
        new Error('Google Apps Script URL is missing.')
      );

      return;

    }


    const requestId =
      'TB-REQ-' +
      Date.now() +
      '-' +
      Math.random().toString(36).slice(2);


    const frameName = 'takwaa-frame-' + requestId;

    const iframe = document.createElement('iframe');

    iframe.name = frameName;
    iframe.style.display = 'none';
    iframe.title = 'Order submission';


    const form = document.createElement('form');

    form.method = 'POST';
    form.action = GOOGLE_SCRIPT_URL;
    form.target = frameName;
    form.style.display = 'none';


    // Order payload

    const payloadInput = document.createElement('input');

    payloadInput.type = 'hidden';
    payloadInput.name = 'payload';
    payloadInput.value = JSON.stringify(payload);


    // Request ID

    const requestInput = document.createElement('input');

    requestInput.type = 'hidden';
    requestInput.name = 'requestId';
    requestInput.value = requestId;


    form.appendChild(payloadInput);
    form.appendChild(requestInput);


    let finished = false;


    // Cleanup

    const cleanup = () => {

      window.removeEventListener('message', onMessage);

      form.remove();
      iframe.remove();

    };


    // Timeout

    const timer = window.setTimeout(() => {

      if (finished) return;

      finished = true;

      cleanup();

      reject(
        new Error(
          'Response timeout. Check Apps Script Executions and Google Sheet.'
        )
      );

    }, 30000);


    // Receive Apps Script response

    const onMessage = (event) => {

      const message = event.data;

      if (
        !message ||
        message.type !== 'TAKWAA_ORDER_RESULT'
      ) {
        return;
      }


      // Match request ID

      if (
        !message.payload ||
        message.payload.requestId !== requestId
      ) {
        return;
      }


      if (finished) return;

      finished = true;

      window.clearTimeout(timer);

      cleanup();


      if (message.payload.ok === true) {

        resolve(message.payload);

      } else {

        reject(
          new Error(
            message.payload.error ||
            'Order could not be saved.'
          )
        );

      }

    };


    window.addEventListener('message', onMessage);

    document.body.appendChild(iframe);
    document.body.appendChild(form);

    form.submit();

  });

}


// ==================================================
// ORDER FORM SUBMISSION
// ==================================================

document.getElementById('orderForm').addEventListener('submit', async (e) => {

  e.preventDefault();

  const form = e.currentTarget;

  const status = document.getElementById('formStatus');

  const btn = form.querySelector('.submit-btn');


  // Get current order

  const data = renderSummary();


  // Validate products

  if (!data.items.length) {

    status.textContent =
      'অনুগ্রহ করে অন্তত একটি গুড় বা কম্বো নির্বাচন করুন।';

    return;

  }


  // Validate delivery area

  if (!data.area) {

    status.textContent =
      'অনুগ্রহ করে ডেলিভারি এলাকা নির্বাচন করুন।';

    areaSelect.focus();

    return;

  }


  // Form data

  const fd = new FormData(form);


  // Prepare order payload

  const payload = {

    orderId: 'TB-' + Date.now(),

    createdAt: new Date().toISOString(),

    customerName: fd.get('name'),

    phone: fd.get('phone'),

    area:
      fd.get('area') === 'khulna'
        ? 'খুলনা সিটির মধ্যে'
        : 'খুলনার বাইরে',

    address: fd.get('address'),

    note: fd.get('note') || '',

    items: data.items.map(i =>
      `${i.name} (${i.qty} kg)`
    ).join('; '),

    // Numeric prices calculated from 1 KG rates

    subtotal: Number(data.subtotal),

    delivery: Number(data.delivery),

    total: Number(data.total),

    source: 'Takwaa Bazar Website'

  };


  // Disable button

  btn.disabled = true;

  btn.textContent = 'অর্ডার সংরক্ষণ হচ্ছে…';

  status.textContent =
    'আপনার অর্ডার সংরক্ষণ করা হচ্ছে…';

  status.classList.remove('order-success');


  try {

    // Submit order to Google Sheets

    const result =
      await submitOrderToGoogleSheets(payload);


    // Success message

    status.textContent =
      `ধন্যবাদ ${payload.customerName}! আপনার অর্ডার সফলভাবে গ্রহণ করা হয়েছে। অর্ডার নম্বর: ${result.orderId || payload.orderId}`;

    status.classList.add('order-success');


    // Reset form

    form.reset();

    comboCheck.checked = false;

    qtySelects.forEach(select => {
      select.value = '0';
    });

    renderSummary();


  } catch (err) {

    console.error(
      'Google Sheets order save failed:',
      err
    );

    status.textContent =
      'অর্ডার সংরক্ষণ করা যায়নি: ' +
      err.message +
      '। অনুগ্রহ করে আবার চেষ্টা করুন।';

    status.classList.remove('order-success');


  } finally {

    btn.disabled = false;

    btn.innerHTML =
      'অর্ডার কনফার্ম করুন <span>→</span>';

  }

});


// ==================================================
// INITIAL SUMMARY
// ==================================================

renderSummary();


// ==================================================
// SCROLL ANIMATION / REVEAL EFFECTS
// ==================================================

(() => {

  const progress =
    document.querySelector('.scroll-progress span');

  const header =
    document.querySelector('.site-header');


  const revealTargets = [

    '.trust-strip',
    '.intro > *',
    '.section-head',
    '.product-card',
    '.minimum-note',
    '.combo-image',
    '.combo-copy',
    '.story-photo',
    '.story-copy > *',
    '.order-heading > *',
    '.order-form-wrap',
    '.order-aside'

  ].flatMap(selector => [

    ...document.querySelectorAll(selector)

  ]);


  revealTargets.forEach((el, index) => {

    if (el.classList.contains('reveal')) {
      return;
    }

    el.classList.add('reveal');


    if (
      el.matches('.combo-copy,.story-copy > *, .order-aside')
    ) {

      el.classList.add('from-right');

    } else if (
      el.matches('.combo-image,.story-photo')
    ) {

      el.classList.add('from-left');

    } else if (
      el.matches('.product-card')
    ) {

      el.classList.add('zoom-in');

    }


    if (el.matches('.product-card')) {

      el.style.transitionDelay =
        `${(index % 5) * 75}ms`;

    }

  });


  // Intersection Observer

  if ('IntersectionObserver' in window) {

    const observer = new IntersectionObserver(

      (entries, obs) => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add('is-visible');

            obs.unobserve(entry.target);

          }

        });

      },

      {
        threshold: 0.12,
        rootMargin: '0px 0px -35px 0px'
      }

    );


    revealTargets.forEach(el => {
      observer.observe(el);
    });


  } else {

    revealTargets.forEach(el => {
      el.classList.add('is-visible');
    });

  }


  // Scroll progress

  let ticking = false;


  const updateScroll = () => {

    const max =
      document.documentElement.scrollHeight -
      window.innerHeight;


    if (progress) {

      progress.style.transform =
        `scaleX(${max > 0 ? window.scrollY / max : 0})`;

    }


    if (header) {

      header.classList.toggle(
        'is-scrolled',
        window.scrollY > 24
      );

    }


    ticking = false;

  };


  window.addEventListener(

    'scroll',

    () => {

      if (!ticking) {

        window.requestAnimationFrame(updateScroll);

        ticking = true;

      }

    },

    {
      passive: true
    }

  );


  updateScroll();

})();
