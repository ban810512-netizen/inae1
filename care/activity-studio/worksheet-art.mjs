// Original vector worksheets. Every drawing is local, printable and independent of emoji fonts.
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ink = '#24584c';

function text(x,y,value,size=24,extra='') {
  return '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+ink+'" stroke="none" font-size="'+size+'" '+extra+'>'+escape(value)+'</text>';
}
function group(x,y,body,scale=1) {
  return '<g transform="translate('+x+' '+y+') scale('+scale+')">'+body+'</g>';
}
function bowl(x,y,scale=1) {
  return group(x,y,'<path d="M-48 0 Q-42 48 0 48 Q42 48 48 0" fill="#fff"/><ellipse cx="0" cy="0" rx="48" ry="10" fill="#fff"/><path d="M-18 48v7h36v-7"/>',scale);
}
function cup(x,y,scale=1) {
  return group(x,y,'<path d="M-30-30h60v50q0 17-30 17t-30-17Z" fill="#fff"/><path d="M30-20h13q24 0 18 25q-4 14-31 14"/><ellipse cx="0" cy="-30" rx="30" ry="5" fill="#fff"/>',scale);
}
function book(x,y,scale=1) {
  return group(x,y,'<path d="M-42-33q22-8 42 5q20-13 42-5v70q-22-8-42 4q-20-12-42-4Z" fill="#fff"/><path d="M0-28v69M-31-12l19 1M-31 1l19 1M12-11l19-1M12 2l19-1"/>',scale);
}
function apple(x,y,scale=1) {
  return group(x,y,'<path d="M0-23q-33-22-43 13q-8 35 16 50q14 8 27 0q13 8 27 0q24-15 16-50q-10-35-43-13Z" fill="#fff"/><path d="M0-23q-1-16 9-24M7-37q10-18 25-10q-3 18-25 10Z" fill="#eef5ef"/>',scale);
}
function key(x,y,scale=1) {
  return group(x,y,'<circle cx="-23" cy="-13" r="22" fill="#fff"/><circle cx="-23" cy="-13" r="8"/><path d="M-8 3l45 45l12-12l-10-10l-9 9l-9-9l9-9l-10-10l-9 9"/>',scale);
}
function flower(x,y,scale=1,blank=false) {
  const petals = Array.from({length:5},(_,i)=>{
    const angle=(i*72-90)*Math.PI/180;
    return '<ellipse cx="'+(Math.cos(angle)*28).toFixed(2)+'" cy="'+(Math.sin(angle)*28).toFixed(2)+'" rx="22" ry="20" fill="#fff"/>';
  }).join('');
  return group(x,y,petals+'<circle r="15" fill="'+(blank?'#fff':'#e4efe5')+'"/>',scale);
}
function pot(x,leafCount,pattern) {
  let leaves = '';
  const positions=[[-23,95,-28],[24,116,28],[-23,139,-28],[23,78,28]];
  for(let i=0;i<leafCount;i++){
    const [cx,cy,angle]=positions[i];
    leaves+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="24" ry="10" transform="rotate('+angle+' '+cx+' '+cy+')" fill="#eef5ef"/>';
  }
  return group(x,0,'<path d="M0 58v109"/>'+leaves+flower(0,49,.64)+'<path d="M-54 160h108l-13 49h-82Z" fill="#fff"/><path d="M-59 158h118v10H-59Z" fill="#fff"/>'+(pattern==='circle'?'<circle cx="0" cy="187" r="10"/>':'<path d="m0 176 13 22h-26Z"/>'));
}
function svg(id,title,description,body,caption,height=230) {
  return '<figure class="sa-worksheet-art" data-activity-art="'+escape(id)+'"><svg class="sa-art-svg" xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 720 '+height+'" role="img" aria-label="'+escape(title)+'" preserveAspectRatio="xMidYMid meet" fill="none" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" font-family="Noto Sans KR, Malgun Gothic, sans-serif"><title>'+escape(title)+'</title><desc>'+escape(description)+'</desc>'+body+'</svg><figcaption>'+escape(caption)+'</figcaption></figure>';
}

const drawings = {
  'focus-03': () => svg('focus-03','밥그릇과 컵 수 세기 그림','왼쪽에 밥그릇 두 개, 오른쪽에 컵 세 개가 있습니다.',
    bowl(90,88)+bowl(220,88)+cup(365,104,.9)+cup(495,104,.9)+cup(625,104,.9)+
    text(90,185,'밥그릇')+text(220,185,'밥그릇')+text(365,185,'컵')+text(495,185,'컵')+text(625,185,'컵'),
    '그림을 하나씩 가리키며 밥그릇과 컵을 세어 보세요.'),

  'focus-04': () => svg('focus-04','두 화분 비교 예시','왼쪽은 잎 세 장과 동그라미 무늬, 오른쪽은 잎 네 장과 세모 무늬입니다. 꽃은 같은 모양입니다.',
    '<rect x="50" y="8" width="285" height="218" rx="12" stroke="#b0c5b6"/><rect x="385" y="8" width="285" height="218" rx="12" stroke="#b0c5b6"/>'+pot(192,3,'circle')+pot(528,4,'triangle'),
    '진행자가 준비한 비교 예시입니다. 잎과 화분 무늬를 비교하고, 아래 빈칸에는 나만의 두 화분을 꾸며 보세요.'),

  'focus-05': () => {
    let body = text(360,36,'같은 순서로 이어 놓아 보세요',25);
    for(let i=0;i<6;i++){
      const x=20+i*116;
      body+='<rect x="'+x+'" y="58" width="100" height="130" rx="10" '+(i>3?'stroke-dasharray="7 6"':'')+'/>';
      if(i<4){
        body+=i%2===0?'<circle cx="'+(x+50)+'" cy="112" r="27" fill="'+ink+'"/>':'<path d="M'+(x+50)+' 82l29 54h-58Z" fill="#fff"/>';
        body+=text(x+50,169,i%2===0?'초록 원':'흰 세모',21);
      }
    }
    return svg('focus-05','동그라미와 세모 반복 무늬','초록 동그라미, 흰 세모, 초록 동그라미, 흰 세모가 있고, 이어 그릴 빈칸 두 개가 있습니다.',body,
      '모양이 달라 흑백으로도 구분할 수 있어요. 마지막 두 칸에 다음 모양을 그리거나 카드를 놓아 주세요.');
  },

  'focus-09': () => svg('focus-09','처음 그림과 바뀐 그림','처음 그림은 찻잔, 책, 사과입니다. 바뀐 그림은 찻잔, 책, 열쇠입니다. 찻잔과 책의 위치는 같습니다.',
    '<rect x="8" y="8" width="342" height="208" rx="12" stroke="#b0c5b6"/><rect x="370" y="8" width="342" height="208" rx="12" stroke="#b0c5b6"/>'+
    text(180,43,'처음 그림',26)+text(540,43,'바뀐 그림',26)+
    cup(66,113,.72)+book(182,113,.72)+apple(292,113,.72)+
    cup(428,113,.72)+book(544,113,.72)+key(654,110,.72)+
    text(66,183,'찻잔',22)+text(182,183,'책',22)+text(292,183,'사과',22)+
    text(428,183,'찻잔',22)+text(544,183,'책',22)+text(654,183,'열쇠',22),
    '오른쪽 그림을 가리고 처음 모습을 살펴본 뒤, 한 가지 바뀐 물건을 찾아보세요.'),

  'movement-04': () => svg('movement-04','곧은 길과 물결 길','위에는 직선 길, 아래에는 완만한 물결 길이 있습니다. 각 길은 왼쪽 출발점에서 오른쪽 빈 도착 원으로 이어집니다.',
    text(360,32,'편한 길을 골라 천천히 따라가요',26)+
    '<path d="M77 79H622" stroke="#c7d9cc" stroke-width="21"/><path d="M77 79H622" stroke-width="3"/>'+
    '<path d="M77 167C170 104 225 218 331 167S503 114 622 167" stroke="#c7d9cc" stroke-width="21"/><path d="M77 167C170 104 225 218 331 167S503 114 622 167" stroke-width="3"/>'+
    '<circle cx="64" cy="79" r="22" fill="#fff"/><circle cx="644" cy="79" r="30" fill="#fff"/><circle cx="64" cy="167" r="22" fill="#fff"/><circle cx="644" cy="167" r="30" fill="#fff"/>'+
    text(64,87,'출발',18)+text(64,175,'출발',18),
    '손가락·손등·굵은 펜 중 편한 방법을 고르세요. 오른쪽 빈 원을 원하는 도착 그림으로 꾸며도 좋아요.'),

  'movement-05': () => svg('movement-05','가벼운 컵 세 개를 놓는 자리','가까운 세 위치에 큰 동그라미 세 개가 있고, 각각 순서를 적을 빈칸이 있습니다.',
    '<circle cx="130" cy="105" r="82"/><circle cx="360" cy="105" r="82"/><circle cx="590" cy="105" r="82"/>'+
    text(130,114,'___ 번',27)+text(360,114,'___ 번',27)+text(590,114,'___ 번',27),
    '가볍고 비어 있는 컵을 사용하세요. 손이 편히 닿는 곳으로 종이를 옮기고, 놓을 순서를 직접 정해도 좋아요.'),

  'movement-09': () => svg('movement-09','손바닥으로 찾아가는 꽃 세 송이','큰 꽃 세 송이가 나란히 있습니다. 원하는 꽃에서 시작하고 쉬어 갈 꽃을 고를 수 있습니다.',
    '<path d="M181 111H307M413 111H539" stroke="#8ba995" stroke-dasharray="7 8"/>'+
    flower(130,103,1.42,true)+flower(360,103,1.42,true)+flower(590,103,1.42,true)+
    text(130,205,'처음 만날 꽃',23)+text(360,205,'쉬어 갈 꽃',23)+text(590,205,'인사할 꽃',23),
    '꽃을 가깝게 놓고 손을 편하게 옮겨 보세요. 모두 가지 않아도 되고, 원하는 꽃에서 쉬어도 좋아요.'),

  'expression-03': () => svg('expression-03','마음을 담는 큰 꽃잎 세 장','위쪽에 한 장, 왼쪽과 오른쪽에 한 장씩 빈 꽃잎 세 장이 있습니다. 글이나 그림, 색을 담을 수 있습니다.',
    '<path d="M360 143v80"/><ellipse cx="360" cy="63" rx="104" ry="55" fill="#fff"/><ellipse cx="229" cy="137" rx="125" ry="65" transform="rotate(-14 229 137)" fill="#fff"/><ellipse cx="491" cy="137" rx="125" ry="65" transform="rotate(14 491 137)" fill="#fff"/><circle cx="360" cy="139" r="42" fill="#eef5ef"/>'+text(360,148,'마음',25),
    '꽃잎 한 장에 고마운 일이나 나에게 해주고 싶은 말을 담아 보세요. 세 장을 모두 채우지 않아도 괜찮아요.'),

  'expression-09': () => svg('expression-09','내가 본 풍경을 담는 빈 창틀','큰 창틀이 네 칸으로 나뉘어 있고, 안쪽은 직접 그릴 수 있도록 비어 있습니다.',
    '<rect x="80" y="12" width="560" height="188" rx="5"/><rect x="91" y="23" width="538" height="166" rx="2" stroke="#a1b7a8"/><path d="M360 23v166M91 106h538"/><path d="M58 200h604v16H58Z" fill="#eef5ef"/>',
    '지금 자리에서 보이는 풍경이나 함께 고른 사진을 살펴보세요. 마음에 드는 한 부분만 빈 창틀에 남겨도 좋아요.'),
};

export function renderWorksheetArt(activity) {
  const render = drawings[activity?.id];
  return typeof render === 'function' ? render() : '';
}
