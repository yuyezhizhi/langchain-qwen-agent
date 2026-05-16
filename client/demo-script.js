/**
 * 面试演示脚本 - 自动化 Demo 流程
 * 使用方法：在浏览器控制台执行 runDemoScript()
 */

export function runDemoScript() {
  console.log('🎬 开始面试演示脚本...');
  
  const steps = [
    { name: '选择演示用例', fn: selectDemoCase },
    { name: '切换 Mock 模式', fn: enableMockMode },
    { name: '启动智能体', fn: startAgent },
    { name: '等待完成', fn: waitForComplete }
  ];
  
  let currentStep = 0;
  
  async function executeStep() {
    if (currentStep >= steps.length) {
      console.log('✅ 演示脚本执行完成！');
      return;
    }
    
    const step = steps[currentStep];
    console.log(`📍 执行步骤 ${currentStep + 1}: ${step.name}`);
    
    try {
      await step.fn();
      currentStep++;
      setTimeout(executeStep, 1000);
    } catch (err) {
      console.error(`❌ 步骤失败：${step.name}`, err);
    }
  }
  
  executeStep();
}

function selectDemoCase() {
  const demoCards = document.querySelectorAll('.demo-card');
  if (demoCards.length > 0) {
    demoCards[0].click();
    console.log('✅ 已选择：互联网产品经理');
  } else {
    console.warn('⚠️ 未找到演示用例卡片');
  }
}

function enableMockMode() {
  const buttons = document.querySelectorAll('button');
  const mockBtn = Array.from(buttons).find(btn => 
    btn.textContent.includes('Mock') || btn.textContent.includes('mock')
  );
  if (mockBtn) {
    mockBtn.click();
    console.log('✅ 已切换 Mock 模式');
  } else {
    console.warn('⚠️ 未找到 Mock 模式按钮');
  }
}

function startAgent() {
  const startBtn = document.querySelector('button.btn-primary');
  if (startBtn && !startBtn.disabled) {
    startBtn.click();
    console.log('✅ 已启动智能体');
  } else {
    console.warn('⚠️ 启动按钮不可用');
  }
}

function waitForComplete() {
  const checkComplete = setInterval(() => {
    const stepTracker = document.querySelector('.step-tracker');
    if (stepTracker) {
      const doneSteps = stepTracker.querySelectorAll('.step-item.done');
      if (doneSteps.length >= 3) {
        clearInterval(checkComplete);
        console.log('✅ 处理完成！可以展示结果了');
      } else {
        console.log(`⏳ 处理中... 完成进度：${doneSteps.length}/3`);
      }
    }
  }, 1000);
}

// 挂载到全局
if (typeof window !== 'undefined') {
  window.runDemoScript = runDemoScript;
  console.log('💡 提示：在控制台执行 runDemoScript() 自动演示');
}
