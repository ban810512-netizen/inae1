const fields = {
  org: ['기관명', 'text', '예: 산청인애노인통합지원센터'],
  name: ['사업명 또는 문서 제목', 'text', '사업명이나 문서 제목'],
  target: ['참여 대상', 'text', '참여 대상과 선정 기준'],
  period: ['기간·일시', 'text', '운영 기간 또는 행사 일시'],
  place: ['장소', 'text', '기관, 마을회관 등'],
  owner: ['담당 부서·담당자', 'text', '담당 부서 또는 직위'],
  purpose: ['추진 배경·필요성', 'area', '어떤 어려움을 확인했고 무엇을 바꾸려는지 적으세요.'],
  activities: ['세부 추진내용', 'area', '일정별 활동과 담당 역할을 적으세요.'],
  outcomes: ['성과목표·측정방법', 'area', '목표치, 측정 시점, 사용할 기록지를 적으세요.'],
  budget: ['계획 예산(원)', 'number', '예: 200000'],
  basis: ['예산 산출근거', 'area', '항목별 단가 × 수량 × 횟수'],
  next: ['평가·후속 계획', 'area', '검토할 자료와 후속 조치'],
  funder: ['공모기관·공고명', 'text', '공고문에 적힌 명칭'],
  criteria: ['공고 요건·심사기준', 'area', '원문에서 확인한 자격, 심사 항목, 필수 첨부자료'],
  continuation: ['사업 종료 후 운영방안', 'area', '후속 운영 주체와 자원'],
  recipient: ['수신처', 'text', '수신 기관 또는 직위'],
  number: ['문서번호', 'text', '기관 문서대장에서 부여한 번호'],
  issued: ['시행일', 'date', ''],
  request: ['요청 사항·회신 방법', 'area', '협조 내용, 회신 기한, 회신 방법'],
  attachments: ['붙임 목록', 'text', '있는 경우에만 입력'],
  contact: ['문의처', 'text', '담당 부서·기관 대표번호'],
  quote: ['확인된 인용문', 'area', '선택 사항. 발언자와 실제 발언을 함께 입력'],
  status: ['행사 진행 상태', 'choice', ['예정', '완료']],
  sessions: ['회기 수', 'number', '예: 4'],
  sessionPlan: ['회기별 세부 활동', 'area', '한 줄에 한 회기씩 목표·활동·준비물·시간을 적으세요.'],
  safety: ['안전·접근성 고려사항', 'area', '참여 어려움이 있는 분의 지원과 진행 시 확인할 사항'],
  planned: ['계획 참여 인원(명)', 'number', '예: 10'],
  actual: ['실제 참여 인원(명)', 'number', '예: 8'],
  spent: ['실제 집행액(원)', 'number', '예: 160000'],
  feedback: ['실제 결과·관찰 근거', 'area', '출석부·활동기록·설문에서 확인한 결과'],
  evidence: ['첨부·증빙자료', 'text', '확보한 자료명만 입력'],
};
export {fields};
const base = ['org', 'name'];
const type = (title, summary, required, rest) => ({title, summary, required: [...base, ...required], fields: [...base, ...rest]});
export const types = {
  plan: type('사업계획서', '필요성부터 실행 일정, 예산, 평가 방법까지 정리합니다.', ['purpose','activities'], ['target','period','owner','budget','purpose','activities','basis','outcomes','next']),
  grant: type('공모사업 신청서', '공고의 심사기준과 우리 기관의 사업 내용을 함께 정리합니다.', ['funder','activities'], ['funder','period','target','budget','purpose','criteria','activities','outcomes','basis','continuation']),
  official: type('공문서', '수신처와 요청 사항을 중심으로 협조 공문을 작성합니다.', ['recipient','request'], ['recipient','owner','number','issued','period','target','activities','request','attachments']),
  press: type('보도자료', '행사 진행 상태에 맞춰 제목과 첫 문단을 작성합니다.', ['period','place','activities'], ['status','period','place','target','purpose','activities','quote','contact']),
  program: type('프로그램 운영안', '회기별 목표와 준비물, 진행 방법을 한 문서에 담습니다.', ['activities','sessions','sessionPlan'], ['target','period','owner','sessions','budget','purpose','activities','sessionPlan','safety','outcomes']),
  report: type('결과보고서', '참여 달성률, 예산 집행률, 잔액을 계산해 실제 성과와 함께 담습니다.', ['activities','feedback'], ['period','target','planned','actual','budget','spent','purpose','activities','outcomes','feedback','next','evidence']),
};
const sample = {
  org:'예시복지센터',name:'우리 동네 장보기 연습',target:'지역 어르신 10명',period:'4월 매주 수요일, 총 4회',owner:'지역돌봄팀',
  place:'센터 교육실과 마을 상점',budget:'200000',basis:'활동 교재 5,000원 × 10명 = 50,000원\n모의 장보기 꾸러미 15,000원 × 10명 = 150,000원',
  purpose:'장보기 목록을 정하고 물건값을 확인하는 일이 어렵다는 의견을 반영해 일상에 가까운 연습을 마련한다.',
  activities:'교육실에서 장보기 목록을 만든 뒤 모의 상점에서 가격을 비교한다. 마지막 회기에는 마을 상점을 방문해 목록과 영수증을 대조한다.',
  outcomes:'참여자 10명 중 8명 이상이 마지막 회기에 스스로 장보기 목록 3가지를 작성하는지 활동지로 확인한다.',
  next:'담당자가 출석부와 활동지를 대조하고 어려웠던 문항을 다음 회기에 보완한다.',
  funder:'예시나눔재단 · 지역생활 지원 공모(가상)',criteria:'가상 심사 항목: 지역 필요성, 실행 가능성, 성과 측정 방법.',
  continuation:'센터 정기 모임에서 활동지를 다시 사용하고 상점 방문 일정을 담당자와 조율한다.',
  recipient:'예시마을 상인회장',number:'예시-001',issued:'2027-03-15',request:'체험 진행이 가능한 상점과 방문 가능 시간을 3월 22일까지 지역돌봄팀으로 회신해 주시기 바랍니다.',
  attachments:'프로그램 운영안 1부',contact:'예시복지센터 지역돌봄팀',status:'예정',sessions:'4',
  sessionPlan:'목록 만들기 · 그림카드로 필요한 물건 3가지 고르기 · 그림카드 · 40분\n가격표 읽기 · 같은 품목의 가격 비교 · 가격표 · 40분\n모의 장보기 · 예산 안에서 물품 선택 · 모형 화폐 · 40분\n생활 적용 · 마을 상점에서 목록 확인 · 활동지 · 50분',
  safety:'외출 전 참여 의사와 보행 보조기 사용 여부를 확인하고, 이동 동선을 함께 점검한다.',
  planned:'10',actual:'8',spent:'160000',
  feedback:'출석부 기준 8명이 참여했고, 마지막 회기에 7명이 도움 없이 목록 3가지를 작성했다. 목표 8명보다 1명 적었다.',
  evidence:'출석부, 회기별 활동지, 지출 증빙 목록',
};
export function exampleFor(id) {
  const values=Object.fromEntries(types[id].fields.map(key=>[key,sample[key]??'']));
  if (id==='official') values.name='어르신 장보기 체험 협조 요청';
  return values;
}
const koreanNumber = new Intl.NumberFormat('ko-KR');
const defined = value => value !== '' && value !== undefined && value !== null;
const readable = value => defined(value) ? String(value) : '[입력 필요]';
const currency = value => defined(value) ? koreanNumber.format(Number(value))+'원' : '[입력 필요]';
function percent(actual,planned) {
  if (!defined(actual) || !defined(planned)) return '[입력 필요]';
  return Number(planned)===0 ? '산정 제외(계획값 0)' : (Number(actual)/Number(planned)*100).toFixed(1)+'%';
}
const count = v => defined(v) ? koreanNumber.format(Number(v))+'명' : '[입력 필요]';
const section = (title, value) => title+'\n'+readable(value);
export function makeDraft(id, v, isExample=false) {
  const f=k=>readable(v[k]);
  const line=(label,k)=>label+'  '+f(k);
  const common=[line('기관','org'),line('사업명','name')];
  const overview=[...common,line('대상','target'),line('기간','period')].join('\n');
  const bud='계획 예산  '+currency(v.budget);
  let blocks;
  switch(id) {
    case 'plan':
      blocks=[overview+'\n'+line('담당','owner')+'\n'+bud,section('1. 사업 필요성',v.purpose),section('2. 성과목표 및 측정방법',v.outcomes),section('3. 추진 일정과 활동',v.activities),section('4. 예산 산출근거',v.basis),section('5. 평가 및 후속 계획',v.next)];
      break;
    case 'grant':
      blocks=[overview+'\n'+line('공모기관·공고명','funder')+'\n신청 예산  '+currency(v.budget),section('1. 지역의 필요와 신청 배경',v.purpose),section('2. 공고 요건 및 대응 항목',v.criteria),section('3. 세부 실행계획',v.activities),section('4. 성과목표와 평가 방법',v.outcomes),section('5. 예산 산출근거',v.basis),section('6. 사업 종료 후 운영방안',v.continuation)];
      break;
    case 'official': {
      const details=[v.period && '일시·기간  '+v.period, v.target && '대상  '+v.target, v.activities && '주요 내용  '+v.activities].filter(Boolean);
      const body=['1. 귀 기관의 협조에 감사드립니다.','2. '+f('request'),...details.map((x,i)=>'  '+['가','나','다'][i]+'. '+x)];
      if(v.attachments) body.push('', '붙임  '+v.attachments.replace(/[.\s]+$/,'')+'.  끝.');
      else body[body.length-1]+='  끝.';
      blocks=[[line('시행','number'),line('시행일','issued'),line('수신','recipient'),line('제목','name')].join('\n'),body.join('\n'),[f('org'),v.owner && '담당  '+v.owner].filter(Boolean).join('\n')];
      break;
    }
    case 'press': {
      const event=v.status==='완료'?'진행했다':'진행할 예정이다';
      blocks=[f('org')+', 「'+f('name')+'」 '+(v.status==='완료'?'마무리':'운영 예정'),f('org')+'에서는 '+f('period')+' '+f('place')+'에서 '+(v.target?v.target+' 대상 ':'')+'「'+f('name')+'」 프로그램을 '+event+'.',v.purpose,v.activities,v.quote && '담당자 발언\n'+v.quote,'문의  '+f('contact')].filter(Boolean);
      break;
    }
    case 'program':
      blocks=[overview+'\n'+line('담당','owner')+'\n운영 횟수  '+f('sessions')+'회\n'+bud,section('1. 개발 배경',v.purpose),section('2. 운영 목표 및 평가 방법',v.outcomes),section('3. 주요 활동',v.activities),section('4. 회기별 세부 활동',String(v.sessionPlan||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map((x,i)=>(i+1)+'회기  '+x).join('\n')),section('5. 안전 및 참여 지원',v.safety)];
      break;
    case 'report': {
      const balance=defined(v.budget)&&defined(v.spent)?currency(Number(v.budget)-Number(v.spent)):'[입력 필요]';
      blocks=[overview,section('1. 추진 목적',v.purpose),section('2. 실제 수행내용',v.activities),'3. 참여 및 사업 성과\n계획 인원  '+count(v.planned)+'\n실제 인원  '+count(v.actual)+'\n참여 달성률  '+percent(v.actual,v.planned)+'\n계획 성과지표  '+f('outcomes')+'\n확인된 결과  '+f('feedback'),'4. 예산 집행 결과\n'+bud+'\n실제 집행액  '+currency(v.spent)+'\n집행률  '+percent(v.spent,v.budget)+'\n잔액  '+balance,section('5. 과정 평가 및 개선사항',v.next),section('6. 첨부자료',v.evidence)];
      break;
    }
    default: throw new Error('알 수 없는 문서 종류');
  }
  return [isExample?'[가상 예시] '+types[id].title:types[id].title,...blocks].join('\n\n');
}
export function checkDraft(id,v,text,example) {
  const issues=[];
  const missing=types[id].required.filter(k=>!defined(v[k]));
  if(missing.length) issues.push('필수 입력 항목을 확인하세요. '+missing.map(k=>fields[k][0]).join(', '));
  if(text.includes('[입력 필요]')) issues.push('본문에 [입력 필요] 표시가 남아 있습니다.');
  if(id==='report') {
    if(defined(v.spent)&&defined(v.budget)&&Number(v.spent)>Number(v.budget)) issues.push('실제 집행액이 계획 예산을 초과했습니다. 증빙과 금액을 확인하세요.');
    if(v.planned==='0'||v.budget==='0') issues.push('계획값이 0인 항목은 비율을 산정할 수 없습니다.');
  }
  if(id==='program' && Number(v.sessions)!==String(v.sessionPlan||'').split(/\r?\n/).filter(x=>x.trim()).length) issues.push('회기 수와 입력한 회기별 활동 줄 수가 다릅니다.');
  if(example) issues.push('가상 예시를 사용한 문서입니다. 실제 제출 전 기관 자료와 대조하세요.');
  return issues;
}
