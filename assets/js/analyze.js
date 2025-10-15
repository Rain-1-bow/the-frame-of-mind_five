(function(){
  // Require login to save
  var user = null; try { user = JSON.parse(localStorage.getItem('fom_user')||'null'); } catch(e) {}

  var dropZone = document.getElementById('dropZone');
  var fileInput = document.getElementById('fileInput');
  var uploadInfo = document.getElementById('uploadInfo');
  var progressWrap = document.querySelector('.progress');
  var progressBar = document.getElementById('uploadProgress');
  var modelDesc = document.getElementById('modelDesc');
  var analyzeBtn = document.getElementById('analyzeBtn');
  var saveBtn = document.getElementById('saveBtn');
  var downloadBtn = document.getElementById('downloadBtn');
  var statusLine = document.getElementById('statusLine');
  var resultSummary = document.getElementById('resultSummary');
  var resultExplain = document.getElementById('resultExplain');
  var chartEl = document.getElementById('resultChart');
  var chartInstance = null;

  function setProgress(p){
    if(!progressWrap||!progressBar) return;
    progressWrap.classList.remove('d-none');
    progressBar.style.width = p+'%';
  }

  function handleFiles(files){
    if(!files || files.length===0) return;
    var f = files[0];
    uploadInfo.textContent = '已选择文件：'+f.name+'（'+Math.round(f.size/1024)+' KB）';
    // Fake upload progress
    var p=0; var timer = setInterval(function(){
      p+=15; setProgress(Math.min(100,p)); if(p>=100){ clearInterval(timer); }
    }, 100);
  }

  if (dropZone) {
    ['dragenter','dragover'].forEach(function(ev){ dropZone.addEventListener(ev, function(e){ e.preventDefault(); e.stopPropagation(); dropZone.classList.add('bg-light'); }); });
    ['dragleave','drop'].forEach(function(ev){ dropZone.addEventListener(ev, function(e){ e.preventDefault(); e.stopPropagation(); dropZone.classList.remove('bg-light'); }); });
    dropZone.addEventListener('drop', function(e){ handleFiles(e.dataTransfer.files); });
  }
  if (fileInput) fileInput.addEventListener('change', function(){ handleFiles(fileInput.files); });

  // Model description
  function updateModelDesc(){
    var svm = document.getElementById('modelSVM');
    modelDesc.textContent = (svm && svm.checked) ? '支持线性与非线性分类，适合中小数据集' : '通过集成多棵决策树提升鲁棒性，适合特征较多的数据';
  }
  document.getElementById('modelSVM').addEventListener('change', updateModelDesc);
  document.getElementById('modelRF').addEventListener('change', updateModelDesc);
  updateModelDesc();

  // Analyze
  function runAnalysis(){
    if(!fileInput.files.length){ alert('请先选择数据文件'); return; }
    analyzeBtn.setAttribute('disabled','true');
    statusLine.textContent = '处理中...';
    resultSummary.classList.add('d-none');
    resultExplain.classList.add('d-none');
    chartEl.classList.add('d-none');

    var steps = 0;
    var timer = setInterval(function(){
      steps++;
      statusLine.textContent = '处理中' + '…'.repeat((steps%3)+1);
      if (steps >= 10) {
        clearInterval(timer);
        statusLine.textContent = '完成';
        // Fake result
        var svm = document.getElementById('modelSVM').checked;
        var model = svm ? 'SVM' : '随机森林';
        var normalScore = Math.round(60 + Math.random()*35);
        var attentionScore = 100 - normalScore;
        resultSummary.classList.remove('d-none');
        resultSummary.classList.toggle('alert-success', normalScore>=70);
        resultSummary.classList.toggle('alert-warning', normalScore<70);
        resultSummary.textContent = '主要结果：处于' + (normalScore>=70? '正常范围' : '需关注区间') + '（置信度 ' + normalScore + '%）';

        // Chart
        chartEl.classList.remove('d-none');
        if (chartInstance) chartInstance.destroy();
        chartInstance = new Chart(chartEl.getContext('2d'), {
          type: 'bar',
          data: {
            labels: ['正常范围','需关注'],
            datasets: [{ label: '评分', data: [normalScore, attentionScore], backgroundColor: ['#22c55e','#f59e0b'] }]
          },
          options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100 } } }
        });

        resultExplain.classList.remove('d-none');
        resultExplain.textContent = '说明：本示例为演示用结果，不代表任何医学建议。建议与专业人士沟通以获得更准确的评估。';

        analyzeBtn.removeAttribute('disabled');
        saveBtn.removeAttribute('disabled');
        downloadBtn.removeAttribute('disabled');

        // Save context to buttons
        saveBtn.dataset.result = JSON.stringify({ model: model, normalScore: normalScore, ts: Date.now() });
      }
    }, 200);
  }

  if (analyzeBtn) analyzeBtn.addEventListener('click', runAnalysis);

  if (saveBtn) saveBtn.addEventListener('click', function(){
    if (!user) { alert('请先登录以保存结果'); return; }
    var meta = null; try { meta = JSON.parse(saveBtn.dataset.result || 'null'); } catch(e) {}
    if(!meta){ alert('请先完成分析'); return; }
    var list = []; try { list = JSON.parse(localStorage.getItem('fom_history')||'[]'); } catch(e) {}
    var id = meta.ts;
    var item = { id: id, timestamp: id, date: new Date(id).toISOString().slice(0,16).replace('T',' '), type: 'ECG', model: meta.model, summary: meta.normalScore>=70?'结果正常':'建议进一步关注' };
    list.unshift(item);
    localStorage.setItem('fom_history', JSON.stringify(list));
    alert('已保存到历史记录');
  });

  if (downloadBtn) downloadBtn.addEventListener('click', function(){
    var meta = null; try { meta = JSON.parse(saveBtn.dataset.result || 'null'); } catch(e) {}
    if(!meta){ alert('请先完成分析'); return; }
    var content = '模型: '+meta.model+'\n正常范围评分: '+meta.normalScore+'\n时间: '+new Date(meta.ts).toLocaleString();
    var blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = '分析报告.txt'; a.click(); URL.revokeObjectURL(url);
  });

  var helpBtn = document.getElementById('helpBtn');
  if (helpBtn) helpBtn.addEventListener('click', function(){
    alert('提示：此页面演示上传、模型选择与结果展示。分析结果仅供产品演示使用。');
  });
})();


