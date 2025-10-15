(function(){
  // Guard: require login
  var userRaw = localStorage.getItem('fom_user');
  if(!userRaw){ window.location.href = 'login.html'; return; }
  var user = null; try { user = JSON.parse(userRaw); } catch(e) {}
  var nameEl = document.getElementById('userName');
  if (nameEl && user) nameEl.textContent = user.name || '用户';
  var logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', function(){
    localStorage.removeItem('fom_user');
    window.location.href = './';
  });

  // Sidebar switching
  var sidebar = document.getElementById('sidebarNav');
  var panes = document.querySelectorAll('.tab-pane');
  if (sidebar) {
    sidebar.addEventListener('click', function(e){
      var btn = e.target.closest('button[data-target]');
      if(!btn) return;
      sidebar.querySelectorAll('button').forEach(function(b){ b.classList.remove('active'); });
      btn.classList.add('active');
      var target = btn.getAttribute('data-target');
      panes.forEach(function(p){ p.classList.remove('show','active'); });
      var pane = document.querySelector(target);
      if (pane) { pane.classList.add('show','active'); }
    });
  }

  // History list
  var tbody = document.getElementById('historyTbody');
  var filterDate = document.getElementById('filterDate');
  var filterType = document.getElementById('filterType');
  var sortOrder = document.getElementById('sortOrder');
  var searchBox = document.getElementById('searchBox');
  var selectAll = document.getElementById('selectAll');
  var deleteSelected = document.getElementById('deleteSelected');
  var pager = document.getElementById('pager');

  function getAll(){
    try { return JSON.parse(localStorage.getItem('fom_history') || '[]'); } catch(e){ return []; }
  }
  function saveAll(list){ localStorage.setItem('fom_history', JSON.stringify(list)); }

  function applyFilters(list){
    var dateVal = filterDate && filterDate.value ? filterDate.value : '';
    var typeVal = filterType && filterType.value ? filterType.value : '';
    var q = (searchBox && searchBox.value || '').toLowerCase();
    var filtered = list.filter(function(item){
      var ok = true;
      if (dateVal) ok = ok && item.date.startsWith(dateVal);
      if (typeVal) ok = ok && item.type === typeVal;
      if (q) ok = ok && (item.model.toLowerCase().includes(q) || (item.summary||'').toLowerCase().includes(q));
      return ok;
    });
    var so = sortOrder && sortOrder.value === 'asc' ? 1 : -1;
    filtered.sort(function(a,b){ return (a.timestamp - b.timestamp) * so; });
    return filtered;
  }

  var pageSize = 8;
  var currentPage = 1;

  function render(){
    var data = applyFilters(getAll());
    var total = data.length;
    var totalPages = Math.max(1, Math.ceil(total / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;
    var start = (currentPage - 1) * pageSize;
    var pageItems = data.slice(start, start + pageSize);

    if (tbody) tbody.innerHTML = pageItems.map(function(item){
      return '<tr>'+
        '<td><input type="checkbox" class="row-check" data-id="'+item.id+'"></td>'+
        '<td>'+item.date+'</td>'+
        '<td>'+item.type+'</td>'+
        '<td>'+item.model+'</td>'+
        '<td>'+item.summary+'</td>'+
        '<td><button class="btn btn-link btn-sm view-detail" data-id="'+item.id+'">查看</button></td>'+
      '</tr>';
    }).join('');

    // pager
    if (pager) {
      var html = '';
      for (var i=1;i<=totalPages;i++) {
        html += '<li class="page-item '+(i===currentPage?'active':'')+'"><a class="page-link" href="#" data-page="'+i+'">'+i+'</a></li>';
      }
      pager.innerHTML = html;
    }
  }

  // Event bindings
  [filterDate, filterType, sortOrder].forEach(function(el){ if(el) el.addEventListener('change', function(){ currentPage=1; render(); }); });
  if (searchBox) searchBox.addEventListener('input', function(){ currentPage=1; render(); });
  if (pager) pager.addEventListener('click', function(e){
    var a = e.target.closest('a[data-page]'); if(!a) return; e.preventDefault(); currentPage = parseInt(a.getAttribute('data-page'),10); render();
  });
  if (selectAll) selectAll.addEventListener('change', function(){
    document.querySelectorAll('.row-check').forEach(function(cb){ cb.checked = selectAll.checked; });
  });
  if (deleteSelected) deleteSelected.addEventListener('click', function(){
    var ids = Array.from(document.querySelectorAll('.row-check:checked')).map(function(cb){ return cb.getAttribute('data-id'); });
    if (ids.length === 0) { alert('请选择要删除的记录'); return; }
    var list = getAll().filter(function(item){ return ids.indexOf(String(item.id)) === -1; });
    saveAll(list); render();
  });
  if (tbody) tbody.addEventListener('click', function(e){
    var btn = e.target.closest('.view-detail'); if(!btn) return;
    var id = btn.getAttribute('data-id');
    var item = getAll().find(function(x){ return String(x.id) === String(id); });
    if (!item) return;
    var detail = '日期: '+item.date+'\n类型: '+item.type+'\n模型: '+item.model+'\n结果: '+item.summary+'\n—\n可在分析页查看更详细的图表。';
    alert(detail);
  });

  // Seed demo history if empty
  if (getAll().length === 0) {
    var now = Date.now();
    var seed = [];
    for (var i=0;i<18;i++){
      var ts = now - i*86400000;
      seed.push({ id: ts, timestamp: ts, date: new Date(ts).toISOString().slice(0,16).replace('T',' '), type: i%2===0?'ECG':'EEG', model: i%3===0?'SVM':'随机森林', summary: i%2===0?'结果正常':'建议进一步关注' });
    }
    saveAll(seed);
  }

  render();
})();


