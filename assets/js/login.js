(function(){
  var form = document.getElementById('loginForm');
  var btn = document.getElementById('loginBtn');
  var btnText = btn ? btn.querySelector('.btn-text') : null;
  var spinner = btn ? btn.querySelector('.spinner-border') : null;
  var toggle = document.getElementById('togglePwd');
  var pwd = document.getElementById('password');
  var userInput = document.getElementById('username');
  var goRegister = document.getElementById('goRegister');

  if (toggle && pwd) {
    toggle.addEventListener('click', function(){
      var type = pwd.getAttribute('type') === 'password' ? 'text' : 'password';
      pwd.setAttribute('type', type);
      toggle.textContent = type === 'password' ? '显示' : '隐藏';
    });
  }

  function setLoading(loading){
    if(!btn) return;
    if(loading){
      btn.setAttribute('disabled', 'true');
      if(spinner) spinner.classList.remove('d-none');
    } else {
      btn.removeAttribute('disabled');
      if(spinner) spinner.classList.add('d-none');
    }
  }

  function validate(){
    var valid = true;
    if(!userInput || !pwd) return false;
    var userVal = userInput.value.trim();
    var pwdVal = pwd.value.trim();
    if(userVal.length < 3){ valid = false; userInput.classList.add('is-invalid'); }
    else { userInput.classList.remove('is-invalid'); }
    if(pwdVal.length < 6){ valid = false; pwd.classList.add('is-invalid'); }
    else { pwd.classList.remove('is-invalid'); }
    return valid;
  }

  if (form) {
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(!validate()) return;
      setLoading(true);
      setTimeout(function(){
        try {
          var user = { id: Date.now(), name: userInput.value.trim(), email: userInput.value.includes('@') ? userInput.value.trim() : userInput.value.trim() + '@example.com' };
          localStorage.setItem('fom_user', JSON.stringify(user));
          if(document.getElementById('remember')?.checked){ localStorage.setItem('fom_remember', '1'); }
          window.location.href = 'dashboard.html';
        } catch(err) {
          alert('登录失败，请重试');
        } finally {
          setLoading(false);
        }
      }, 900);
    });
  }

  // fake switch to register
  if (goRegister) {
    goRegister.addEventListener('click', function(e){
      e.preventDefault();
      alert('示例站点：注册流程未接入后端，您可直接使用任意账户登录。');
    });
  }
})();


