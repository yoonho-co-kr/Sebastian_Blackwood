export type OperatorLang = "ko" | "en" | "me";

export const operatorUi = {
  ko: {
    desk: "블랙우드 운영 데스크", newGame: "새 모임", operatorAccess: "운영자 접속", pin: "운영자 PIN", unlock: "잠금 해제",
    create6: "6인 게임 만들기", create7: "7인 게임 만들기", playerCount:"플레이어 수",activeCast:"활성 등장인물",storyAdapts:"스토리와 증거가 선택한 인원수에 맞게 자동으로 변경됩니다.",createGame:"게임 만들기", status: "게임 상태", players: "플레이어", evidence: "증거",
    messages: "익명 메시지", joinCode: "참여 코드", auto: "자동 진행", manual: "수동 진행", standard: "표준 · 110분",
    demo: "데모 · 빠른 진행", running: "진행 중", paused: "일시정지", choose: "자동 타임라인을 선택하거나 수동으로 진행하세요.",
    startAuto: "반자동 시작", quickDemo: "빠른 데모", pause: "일시정지", resume: "계속", next: "다음 즉시 공개", manualReturn: "수동으로 전환",
    begin: "사건 시작", enable: "인물 정보 공개", lock: "인물 정보 잠금", accusations: "최종 지목 열기", truth: "진실 공개", disconnect: "연결 끊기", endGame: "게임 종료 및 전원 연결 끊기",
    sealed: "개의 지목이 제출됨", random: "무작위 배정", unassigned: "미배정", connected: "접속", offline: "오프라인",
    retract: "회수", reveal: "전체 공개", sendPrivate: "개인 전달", template: "저장된 문구", english: "영어", montenegrin: "몬테네그로어",
    audience: "수신 대상", everyone: "모두", send: "UNKNOWN 메시지 보내기", nextEvent: "다음 자동 이벤트", eventEvidence: "증거", eventMessage: "메시지", eventStatus: "상태 전환", complete: "자동 일정 완료", agreement: "명 동의", grace: "전원 동의가 없어 30초 유예 중",
  },
  en: {
    desk: "Blackwood control desk", newGame: "New gathering", operatorAccess: "Operator access", pin: "Operator PIN", unlock: "Unlock",
    create6: "Create 6-player game", create7: "Create 7-player game", playerCount:"Player count",activeCast:"Active cast",storyAdapts:"Story evidence will automatically adapt to this player count.",createGame:"Create game", status: "Game status", players: "Players", evidence: "Evidence",
    messages: "Anonymous messages", joinCode: "Join code", auto: "Auto director", manual: "Manual control", standard: "Standard · 110 minutes",
    demo: "Demo · rapid sequence", running: "Running", paused: "Paused", choose: "Choose a guided timeline or keep manual control.",
    startAuto: "Start semi-auto", quickDemo: "Quick demo", pause: "Pause", resume: "Resume", next: "Release next now", manualReturn: "Return to manual",
    begin: "Begin incident", enable: "Enable dossiers", lock: "Lock dossiers", accusations: "Open final accusations", truth: "Reveal the truth", disconnect: "Disconnect", endGame: "End game & disconnect all",
    sealed: "accusation(s) sealed", random: "Random assignment", unassigned: "Unassigned", connected: "Connected", offline: "Offline",
    retract: "Retract", reveal: "Reveal to all", sendPrivate: "Send privately", template: "Saved template", english: "English", montenegrin: "Montenegrin",
    audience: "Audience", everyone: "Everyone", send: "Send UNKNOWN message", nextEvent: "Next automatic event", eventEvidence: "Evidence", eventMessage: "Message", eventStatus: "Status change", complete: "Automatic schedule complete", agreement: "agree", grace: "Waiting through the 30-second grace period",
  },
  me: {
    desk: "Kontrolni sto Blackwood", newGame: "Novo okupljanje", operatorAccess: "Pristup operatera", pin: "PIN operatera", unlock: "Otključaj",
    create6: "Kreiraj igru za 6", create7: "Kreiraj igru za 7", playerCount:"Broj igrača",activeCast:"Aktivni likovi",storyAdapts:"Priča i dokazi automatski se prilagođavaju izabranom broju igrača.",createGame:"Kreiraj igru", status: "Status igre", players: "Igrači", evidence: "Dokazi",
    messages: "Anonimne poruke", joinCode: "Kod za pristup", auto: "Automatsko vođenje", manual: "Ručno upravljanje", standard: "Standardno · 110 minuta",
    demo: "Demo · ubrzano", running: "U toku", paused: "Pauzirano", choose: "Izaberite vođenu vremensku liniju ili ručno upravljanje.",
    startAuto: "Pokreni poluautomatski", quickDemo: "Brzi demo", pause: "Pauziraj", resume: "Nastavi", next: "Objavi sljedeće", manualReturn: "Vrati ručno",
    begin: "Pokreni incident", enable: "Otvori dosijee", lock: "Zaključaj dosijee", accusations: "Otvori optužbe", truth: "Otkrij istinu", disconnect: "Prekini vezu", endGame: "Završi igru i odjavi sve",
    sealed: "optužbi je predato", random: "Nasumična dodjela", unassigned: "Nedodijeljeno", connected: "Povezan", offline: "Van mreže",
    retract: "Povuci", reveal: "Objavi svima", sendPrivate: "Pošalji privatno", template: "Sačuvani obrazac", english: "Engleski", montenegrin: "Crnogorski",
    audience: "Primaoci", everyone: "Svi", send: "Pošalji UNKNOWN poruku", nextEvent: "Sljedeći automatski događaj", eventEvidence: "Dokaz", eventMessage: "Poruka", eventStatus: "Promjena statusa", complete: "Automatski raspored je završen", agreement: "saglasno", grace: "U toku je dodatnih 30 sekundi čekanja",
  },
} as const;
