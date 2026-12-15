/* 我要验牌 · 官网脚本
   只做三件事：渲染版本信息、控制下载按钮状态、复制 SHA-256。
   页面默认已内联同一份数据的静态副本，脚本加载失败或 fetch 失败时页面依然可读。 */

(function () {
  'use strict';

  var FALLBACK = {
    version: '1.1.0',
    publishedAt: '2026-12-13',
    platform: 'Windows 10 / 11（x64）',
    fileName: 'RiftTrace-Setup-1.1.0.exe',
    sizeBytes: 113375628,
    sha256: '6FE2153D908C034E9509CA427B63B51A820AEC8F9E900FE733C1250AC1FB21DB',
    downloadUrl: 'https://github.com/Ghost-Ying/RiftTrace-Web/releases/download/v1.1.0/RiftTrace-Setup-1.1.0.exe',
    releaseUrl: 'https://github.com/Ghost-Ying/RiftTrace-Web/releases/tag/v1.1.0',
    downloadPending: true,
    downloadPendingNote: '安装包尚未上传到本仓库的 Release，上传后下载按钮会自动生效。'
  };

  function formatSize(bytes) {
    if (!bytes || bytes < 0) return '';
    var mb = bytes / (1024 * 1024);
    return (mb >= 100 ? mb.toFixed(1) : mb.toFixed(2)) + ' MB';
  }

  function setAll(selector, text) {
    if (!text) return;
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i += 1) {
      nodes[i].textContent = text;
    }
  }

  function render(rel) {
    setAll('.js-version', 'v' + rel.version);
    setAll('.js-date', rel.publishedAt);
    setAll('.js-platform', rel.platform);
    setAll('.js-file', rel.fileName);
    setAll('.js-size', formatSize(rel.sizeBytes));
    setAll('.js-sha', rel.sha256);

    var releaseLink = document.querySelector('.js-release-link');
    if (releaseLink && rel.releaseUrl) {
      releaseLink.href = rel.releaseUrl;
    }

    var btn = document.querySelector('.js-download-btn');
    var status = document.querySelector('.js-download-status');
    if (!btn) return;

    if (rel.downloadPending) {
      btn.removeAttribute('href');
      btn.setAttribute('aria-disabled', 'true');
      btn.textContent = '下载入口待开放';
      if (status) status.textContent = rel.downloadPendingNote || '';
      return;
    }

    btn.href = rel.downloadUrl;
    btn.removeAttribute('aria-disabled');
    btn.textContent = '下载安装包（' + formatSize(rel.sizeBytes) + '）';
    if (status) status.textContent = '';
  }

  function loadRelease() {
    if (!window.fetch || location.protocol === 'file:') {
      render(FALLBACK);
      return;
    }

    fetch('data/releases.json', { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        render(data && data.latest ? data.latest : FALLBACK);
      })
      .catch(function () {
        render(FALLBACK);
      });
  }

  function bindCopy() {
    var btn = document.querySelector('[data-copy-sha]');
    var shaNode = document.querySelector('.js-sha');
    if (!btn || !shaNode) return;

    btn.addEventListener('click', function () {
      var text = shaNode.textContent.trim();
      var done = function () {
        btn.textContent = '已复制';
        setTimeout(function () {
          btn.textContent = '复制';
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, selectFallback);
        return;
      }
      selectFallback();

      function selectFallback() {
        var range = document.createRange();
        range.selectNodeContents(shaNode);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        btn.textContent = '请手动复制';
      }
    });
  }

  function init() {
    loadRelease();
    bindCopy();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
