/* ControlLab — 커리큘럼 & 모의고사 데이터
 * PRD v1.1 (정보 교과 「제어구조」) 기반.
 * 채점 방식:
 *   mode "auto"  : 학생 코드 출력 == 정답 풀이 출력 (동일 stdin) 비교
 *   mode "regex" : 1회 실행 후 출력이 pattern 정규식과 일치하면 정답 (난수 문제)
 *   mode "manual": 자동 채점 불가(대화형/난수 게임). 1회 이상 실행 후 "이해했어요"로 완료
 */

const DIFF = { easy: "하", mid: "중", hard: "상" };

const UNITS = [
  {
    id: "u1",
    no: "1",
    title: "조건문",
    desc: "조건식의 참/거짓에 따라 실행 흐름을 바꾸는 선택 구조.",
    concepts: ["c1_1", "c1_2", "c1_3", "c1_4"],
    exam: "m1",
  },
  {
    id: "u2",
    no: "2",
    title: "반복문",
    desc: "같은 명령을 반복해 비효율을 없애는 구조. for·while·break·continue.",
    concepts: ["c2_1", "c2_2", "c2_3", "c2_4_5"],
    exam: "m2",
  },
  {
    id: "u3",
    no: "3",
    title: "제어 구조 프로그래밍",
    desc: "조건·반복을 모듈·함수와 결합해 실제 프로그램을 만든다.",
    concepts: ["c3_1", "c3_2", "c3_3"],
    exam: "m3",
  },
];

const CONCEPTS = {
  /* ───────────────────────── 대단원 1 — 조건문 ───────────────────────── */
  c1_1: {
    id: "c1_1", unit: "u1", no: "1.1", title: "단순 조건문 (if)",
    intro: [
      "가장 단순한 형태의 조건문으로, <b>조건식이 참(True)일 때만</b> 특정 명령문을 실행한다. 거짓이면 if 블록을 건너뛴다.",
      "조건식 끝에는 <b>콜론(:)</b>, 참일 때 실행할 명령문은 <b>들여쓰기</b>로 블록을 구분한다.",
    ],
    syntax: `if 조건식 :
    명령문1   # 참일 때만 실행(들여쓰기)
명령문2       # 조건과 무관하게 항상 실행`,
    examples: [{
      label: "예제 19", desc: "어린이 보호구역에서 속도가 30 초과면 '과속입니다'를 출력.",
      code: `speed = int(input())
if speed > 30 :
    print("과속입니다.")
print("시속 30km를 유지하세요.")`,
      result: "입력 34 → 과속입니다. / 시속 30km를 유지하세요.",
    }],
    problems: [
      {
        difficulty: "easy", tag: "단순 if 적용",
        prompt: "정수를 입력받아 0보다 크면 <code>양수입니다</code>를 출력하는 프로그램을 작성하시오.",
        io: "예시: 입력 5 → 출력 양수입니다 · 입력 -2 → (출력 없음)",
        starter: "n = int(input())\n# 여기에 작성",
        feedbackOk: "정답! 조건이 참일 때만 명령이 실행되는 if의 핵심을 정확히 썼어요.",
        feedbackNo: "조건식 끝의 콜론(:)과 print 줄의 들여쓰기를 확인하세요.",
        solution: `n = int(input())
if n > 0:
    print("양수입니다")`,
        stdins: ["5", "-2", "0", "100"],
      },
      {
        difficulty: "mid", tag: "조건 충족 + 무조건 실행 구분",
        prompt: "시험 점수를 입력받아 60점 이상이면 <code>합격</code>을 출력하고, 점수와 무관하게 마지막에 항상 <code>채점 완료</code>를 출력하시오.",
        io: "예시: 입력 72 → 합격 / 채점 완료 · 입력 40 → 채점 완료",
        starter: "score = int(input())\n",
        feedbackOk: "좋아요! '합격'은 if 안(들여쓰기), '채점 완료'는 밖에 둬 항상 실행되게 했네요.",
        feedbackNo: "'채점 완료'가 if 블록 안으로 들여쓰기되면 불합격일 때 안 나와요. 들여쓰기를 빼보세요.",
        solution: `score = int(input())
if score >= 60:
    print("합격")
print("채점 완료")`,
        stdins: ["72", "40", "60", "59"],
      },
      {
        difficulty: "hard", tag: "문자열 비교 + 다중 조건(and)",
        prompt: "아이디와 비밀번호를 차례로 입력받아, 아이디가 <code>admin</code>이고 동시에 비밀번호가 <code>1234</code>일 때만 <code>로그인 성공</code>을 출력하시오.",
        io: "예시: admin,1234 → 로그인 성공 · admin,0000 → (출력 없음)",
        starter: "uid = input()\npw = input()\n",
        feedbackOk: "훌륭해요! 두 조건을 and로 묶어 둘 다 참일 때만 실행되도록 했습니다.",
        feedbackNo: "==(같다)와 =(대입)을 혼동했거나, 두 조건을 and로 연결했는지 확인하세요.",
        solution: `uid = input()
pw = input()
if uid == "admin" and pw == "1234":
    print("로그인 성공")`,
        stdins: ["admin\n1234", "admin\n0000", "guest\n1234", "admin\n12345"],
      },
    ],
  },

  c1_2: {
    id: "c1_2", unit: "u1", no: "1.2", title: "if ~ else 문",
    intro: [
      "조건식이 참일 때와 거짓일 때 실행하는 명령문이 다른 구조. 참이면 명령문1, 거짓이면 명령문2를 실행한다.",
      "<b>else 뒤에는 조건식을 쓰지 않으며</b>, 콜론(:)은 반드시 붙인다.",
    ],
    syntax: `if 조건식 :
    명령문1   # 참일 때
else :
    명령문2   # 거짓일 때`,
    examples: [{
      label: "예제 20", desc: "입력이 'a'면 어린이 보호구역(30km), 아니면 일반도로(50km) 안내.",
      code: `road = input()
if road == "a" :
    print("어린이 보호 30km/h")
else :
    print("일반 50km/h")`,
      result: "입력 b → 일반 50km/h",
    }],
    problems: [
      {
        difficulty: "easy", tag: "짝수/홀수 분기",
        prompt: "정수를 입력받아 짝수면 <code>짝수</code>, 홀수면 <code>홀수</code>를 출력하시오. (나머지 연산 % 활용)",
        io: "예시: 입력 8 → 짝수 · 입력 5 → 홀수",
        starter: "n = int(input())\n",
        feedbackOk: "정답! n%2==0 으로 나누어떨어짐을 판단했네요.",
        feedbackNo: "짝수 판정은 2로 나눈 나머지가 0인지(n % 2 == 0) 확인해야 해요.",
        solution: `n = int(input())
if n % 2 == 0:
    print("짝수")
else:
    print("홀수")`,
        stdins: ["8", "5", "0", "-3"],
      },
      {
        difficulty: "mid", tag: "경곗값 비교",
        prompt: "나이를 입력받아 20세 이상이면 <code>성인</code>, 그렇지 않으면 <code>미성년자</code>를 출력하시오.",
        io: "예시: 입력 20 → 성인 · 입력 19 → 미성년자",
        starter: "age = int(input())\n",
        feedbackOk: "정확해요! '이상'은 >= 로, 20을 포함하도록 경곗값을 처리했습니다.",
        feedbackNo: "'20세 이상'은 20을 포함하므로 > 가 아니라 >= 를 써야 해요.",
        solution: `age = int(input())
if age >= 20:
    print("성인")
else:
    print("미성년자")`,
        stdins: ["20", "19", "21", "0"],
      },
      {
        difficulty: "hard", tag: "두 값 비교로 큰 수 찾기",
        prompt: "두 정수 a, b를 차례로 입력받아 더 큰 수를 출력하시오. (같으면 그 값을 출력)",
        io: "예시: 7,3 → 7 · 2,9 → 9",
        starter: "a = int(input())\nb = int(input())\n",
        feedbackOk: "좋아요! a>=b 한 번의 비교로 큰 값을 정확히 골랐습니다.",
        feedbackNo: "a가 b보다 클 때와 아닐 때를 if/else로 나눠 각각 출력했는지 보세요.",
        solution: `a = int(input())
b = int(input())
if a >= b:
    print(a)
else:
    print(b)`,
        stdins: ["7\n3", "2\n9", "5\n5", "-1\n-8"],
      },
    ],
  },

  c1_3: {
    id: "c1_3", unit: "u1", no: "1.3", title: "중첩 조건문",
    intro: [
      "조건문 안에 또 다른 조건문을 포함하는 구조. if 안에 if가, else 안에 if가 들어갈 수 있다.",
      "조건식1이 참일 때 다시 조건식2를 검사하는 식으로 <b>단계적으로 범위를 좁혀</b> 판단한다.",
    ],
    syntax: `if 조건식1 :
    if 조건식2 :
        명령문1
    else :
        명령문2
else :
    명령문3`,
    examples: [{
      label: "예제 21", desc: "고속도로=100, 일반도로는 어린이보호구역이면 30, 아니면 50.",
      code: `a = input("고속/일반? ")
if a == "고속 도로" :
    limit = 100
else :
    b = input("보호구역? ")
    if b == "있음" :
        limit = 30
    else :
        limit = 50
print("제한 속도는", limit, "km/h")`,
      result: "고속 도로 → 제한 속도는 100 km/h",
    }],
    problems: [
      {
        difficulty: "easy", tag: "if 안의 if",
        prompt: "점수를 입력받아 60점 이상이면 <code>합격</code>을 출력하고, 그 경우 중에서 90점 이상이면 추가로 <code>우수</code>를 출력하시오.",
        io: "예시: 95 → 합격/우수 · 70 → 합격 · 50 → (출력 없음)",
        starter: "s = int(input())\n",
        feedbackOk: "정답! 합격 판정 안에서 다시 우수를 검사하는 중첩 구조를 잘 만들었어요.",
        feedbackNo: "'우수' 판정용 if가 '합격' if 블록 안에 들여쓰기되어 있는지 확인하세요.",
        solution: `s = int(input())
if s >= 60:
    print("합격")
    if s >= 90:
        print("우수")`,
        stdins: ["95", "70", "50", "90"],
      },
      {
        difficulty: "mid", tag: "else 안의 if (3분기)",
        prompt: "아이디·비밀번호를 입력받아 ① 아이디가 admin이 아니면 <code>아이디 없음</code>, ② 아이디는 맞지만 비번이 1234가 아니면 <code>비번 오류</code>, ③ 둘 다 맞으면 <code>관리자 로그인</code>을 출력하시오.",
        io: "예시: admin,1234 → 관리자 로그인 · admin,0000 → 비번 오류 · guest,1234 → 아이디 없음",
        starter: "uid = input()\npw = input()\n",
        feedbackOk: "좋아요! 아이디를 먼저 거른 뒤 그 안에서 비번을 검사하는 중첩을 정확히 구성했습니다.",
        feedbackNo: "바깥 if로 아이디를 먼저 판단하고, 그 안에서 비번을 if/else로 나눴는지 보세요.",
        solution: `uid = input()
pw = input()
if uid == "admin":
    if pw == "1234":
        print("관리자 로그인")
    else:
        print("비번 오류")
else:
    print("아이디 없음")`,
        stdins: ["admin\n1234", "admin\n0000", "guest\n1234", "admin\n9999"],
      },
      {
        difficulty: "hard", tag: "양수→짝/홀, 0, 음수 분류",
        prompt: "정수를 입력받아 양수면 다시 짝/홀을 가려 <code>양의 짝수</code>/<code>양의 홀수</code>, 0이면 <code>영</code>, 음수면 <code>음수</code>를 출력하시오.",
        io: "예시: 4 → 양의 짝수 · 7 → 양의 홀수 · 0 → 영 · -3 → 음수",
        starter: "n = int(input())\n",
        feedbackOk: "훌륭! 부호로 큰 분기를 나누고, 양수 안에서 다시 짝/홀을 중첩 판단했어요.",
        feedbackNo: "양수일 때만 짝/홀 검사가 들어가야 합니다. 0과 음수 분기를 elif/else로 분리했는지 확인하세요.",
        solution: `n = int(input())
if n > 0:
    if n % 2 == 0:
        print("양의 짝수")
    else:
        print("양의 홀수")
elif n == 0:
    print("영")
else:
    print("음수")`,
        stdins: ["4", "7", "0", "-3"],
      },
    ],
  },

  c1_4: {
    id: "c1_4", unit: "u1", no: "1.4", title: "다중 조건문 (if · elif · else)",
    intro: [
      "선택 사항이 여러 개일 때 사용한다. 조건을 <b>위에서부터 차례로 검사</b>해 처음 참이 되는 분기 하나만 실행하고 빠져나온다.",
      "elif에는 반드시 조건식이 있어야 하며, else는 생략할 수 있다.",
    ],
    syntax: `if 조건1 :
    명령문1
elif 조건2 :
    명령문2
else :
    명령문3`,
    note: "QUIZ 포인트 — 왜 <code>elif 60 &lt;= n &lt; 80</code>처럼 안 써도 될까? 위에서 <code>n &gt;= 80</code>이 이미 걸러졌으므로, elif 시점엔 80 미만이 보장돼 <code>n &gt;= 60</code>만으로 충분하다.",
    examples: [{
      label: "예제 22", desc: "점수→학점: 80↑ A, 60↑ B, 그 외 C.",
      code: `n = int(input())
if n >= 80 :
    print("A")
elif n >= 60 :
    print("B")
else :
    print("C")`,
      result: "입력 75 → B",
    }],
    problems: [
      {
        difficulty: "easy", tag: "값 매칭 분기",
        prompt: "신호등 색을 입력받아 <code>빨강→정지</code>, <code>노랑→주의</code>, <code>초록→출발</code>을 출력하시오.",
        io: "예시: 초록 → 출발",
        starter: "c = input()\n",
        feedbackOk: "정답! 각 색을 if·elif·else로 깔끔하게 매칭했어요.",
        feedbackNo: "문자열 비교는 ==를 쓰고, 각 분기를 elif로 이어줬는지 확인하세요.",
        solution: `c = input()
if c == "빨강":
    print("정지")
elif c == "노랑":
    print("주의")
else:
    print("출발")`,
        stdins: ["초록", "빨강", "노랑"],
      },
      {
        difficulty: "mid", tag: "구간 학점 (4단계)",
        prompt: "점수를 입력받아 90↑ <code>A</code>, 80↑ <code>B</code>, 70↑ <code>C</code>, 그 외 <code>F</code>를 출력하시오. (위에서부터 검사되는 순서를 이용)",
        io: "예시: 85 → B · 60 → F",
        starter: "s = int(input())\n",
        feedbackOk: "좋아요! 높은 점수부터 검사해 elif 조건을 한쪽 부등호로 단순화했네요.",
        feedbackNo: "조건 순서가 중요해요. 90→80→70 순으로 내려가며 검사해야 겹치지 않습니다.",
        solution: `s = int(input())
if s >= 90: print("A")
elif s >= 80: print("B")
elif s >= 70: print("C")
else: print("F")`,
        stdins: ["85", "60", "90", "70", "100"],
      },
      {
        difficulty: "hard", tag: "계산 + 구간 분류 (BMI)",
        prompt: "키(m)와 몸무게(kg)를 입력받아 BMI = 몸무게 ÷ (키×키)를 구하고, 18.5 미만 <code>저체중</code>, 23 미만 <code>정상</code>, 25 미만 <code>과체중</code>, 그 이상 <code>비만</code>으로 분류해 출력하시오.",
        io: "예시: 1.7,60 → BMI 20.76… → 정상",
        starter: "h = float(input())\nw = float(input())\n",
        feedbackOk: "훌륭! 계산 결과를 변수에 담고 구간별 elif로 분류하는 실전 패턴을 완성했어요.",
        feedbackNo: "BMI 계산식의 괄호(키×키)와 구간 경곗값(미만/이상)을 다시 확인하세요.",
        solution: `h = float(input())
w = float(input())
bmi = w / (h * h)
if bmi < 18.5: print("저체중")
elif bmi < 23: print("정상")
elif bmi < 25: print("과체중")
else: print("비만")`,
        stdins: ["1.7\n60", "1.7\n50", "1.7\n70", "1.7\n80"],
      },
    ],
  },

  /* ───────────────────────── 대단원 2 — 반복문 ───────────────────────── */
  c2_1: {
    id: "c2_1", unit: "u2", no: "2.1", title: "단순 for 문 + range()",
    intro: [
      "원본 교과서는 for문을 <b>형식 1(리스트)</b>, <b>형식 2(문자열)</b>, <b>형식 3(range)</b> 세 가지로 구분한다.",
      "<code>range([시작], 종료, [증감])</code> — 시작 생략 시 0, 증감 생략 시 1. 범위는 <b>종료값 −1까지</b>. 음수 증감 시 시작 &gt; 종료 필수.",
    ],
    syntax: `for a in [1, 2, 3]:   # 형식1 리스트
    print(a)
for a in "hello":     # 형식2 문자열
    print(a)
for a in range(1, 4): # 형식3 range
    print(a)          # 1 2 3`,
    examples: [
      { label: "예제 23", desc: "형식 1 — 리스트 반복", code: `for a in [1,2,3]:
    print(a)   # 1 2 3`, result: "1 / 2 / 3" },
      { label: "예제 24", desc: "형식 2 — 문자열 반복", code: `for a in "hello":
    print(a)   # h e l l o`, result: "h / e / l / l / o" },
      { label: "예제 25", desc: "형식 3 — range() 반복", code: `for a in range(1,4):
    print(a)   # 1 2 3
# TIP: print(a, end=" ") → 한 줄 출력`, result: "1 / 2 / 3" },
      { label: "예제 26", desc: "range 음수 증감 — 카운트다운. 증감값이 음수일 때 종료값+1까지 감소.", code: `import time
for i in range(5,0,-1):
    print(i,"초 남았습니다.")
    time.sleep(1)
print("종료")`, result: "5초…4초…1초 → 종료" },
      { label: "예제 27", desc: "사용자 입력 + range 응용 — 단 입력 → 해당 구구단 출력.", code: `d = int(input("몇 단? "))
for i in range(1,10):
    a = d * i
    print(d,"*",i,"=",a)`, result: "5단 → 5*1=5 … 5*9=45" },
    ],
    problems: [
      {
        difficulty: "easy", tag: "range 기본 (형식3)",
        prompt: "for와 range를 사용해 1부터 5까지 한 줄에 하나씩 출력하시오.",
        io: "출력: 1 / 2 / 3 / 4 / 5 (각 줄)",
        starter: "",
        feedbackOk: "정답! range(1,6)이 5까지 포함한다는 경계(종료값−1)를 정확히 이해했어요.",
        feedbackNo: "5를 포함하려면 range(1, 6)으로 써야 합니다. range는 종료값 직전까지입니다.",
        solution: `for i in range(1, 6):
    print(i)`,
        stdins: [""],
      },
      {
        difficulty: "mid", tag: "음수 증감 (예제26 응용)",
        prompt: "정수 n을 입력받아 n부터 1까지 거꾸로 한 줄에 하나씩 출력하시오. (range 음수 증감 활용)",
        io: "예시: 5 → 5 4 3 2 1",
        starter: "n = int(input())\n",
        feedbackOk: "좋아요! range(n, 0, -1)로 음수 step을 정확히 적용했네요.",
        feedbackNo: "음수 step은 시작 > 종료여야 해요. range(n, 0, -1)에서 종료가 0이면 1까지만 출력됩니다.",
        solution: `n = int(input())
for i in range(n, 0, -1):
    print(i)`,
        stdins: ["5", "1", "3"],
      },
      {
        difficulty: "hard", tag: "예제27 응용 — 문자열 + 누적",
        prompt: "문자열을 입력받아 for로 한 글자씩 순회하며 모음(a e i o u)의 개수를 세어 출력하시오.",
        io: "예시: hello → 2",
        starter: "s = input()\n",
        feedbackOk: "훌륭! 형식 2(문자열 for)와 조건문을 결합해 문자 분류까지 완성했어요.",
        feedbackNo: "`if c in 'aeiou'`처럼 in 연산자로 모음을 판별했는지 확인하세요.",
        solution: `s = input()
cnt = 0
for c in s:
    if c in "aeiou":
        cnt += 1
print(cnt)`,
        stdins: ["hello", "aeiou", "xyz", "programming"],
      },
    ],
  },

  c2_2: {
    id: "c2_2", unit: "u2", no: "2.2", title: "중첩 for 문",
    intro: [
      "for 문 안에 또 다른 for 문이 들어간 구조. <b>외부 for가 한 번 돌 때마다 내부 for가 처음부터 끝까지 모두 실행</b>된다.",
      "구구단·표·도형처럼 2차원 반복에 쓰인다.",
    ],
    syntax: `for i in range(2) :      # 외부
    for j in range(3) :  # 내부
        print(i, j)
# i=0:(0,0)(0,1)(0,2) → i=1:(1,0)(1,1)(1,2)`,
    examples: [{
      label: "예제 28", desc: "구구단 2단~9단 출력.",
      code: `for i in range(2, 10) :
    for j in range(1, 10) :
        print(i,"*",j,"=",i*j)`,
      result: "2*1=2 … 9*9=81",
    }],
    problems: [
      {
        difficulty: "easy", tag: "사각형 별",
        prompt: "중첩 for로 별(*)을 가로 3개 × 세로 3줄의 사각형으로 출력하시오.",
        io: "출력: 세 줄 모두 ***",
        starter: "",
        feedbackOk: "정답! 내부 for로 한 줄을 만들고 외부 for로 줄을 반복했어요.",
        feedbackNo: "한 줄 별은 print(\"*\", end=\"\")로 붙이고, 한 줄 끝에 줄바꿈(print())을 넣었는지 보세요.",
        solution: `for i in range(3):
    for j in range(3):
        print("*", end="")
    print()`,
        stdins: [""],
      },
      {
        difficulty: "mid", tag: "삼각형 별 (가변 내부 범위)",
        prompt: "내부 범위가 줄마다 늘어나는 직각삼각형을 출력하시오. (1줄=별1, 2줄=별2 … 4줄=별4)",
        io: "출력: * / ** / *** / ****",
        starter: "",
        feedbackOk: "좋아요! 내부 range가 외부 변수 i에 의존하게 만들어 줄마다 길이가 변하도록 했네요.",
        feedbackNo: "내부 for의 횟수를 i에 연동(range(i+1))해야 줄마다 별 개수가 늘어나요.",
        solution: `for i in range(1, 5):
    for j in range(i):
        print("*", end="")
    print()`,
        stdins: [""],
      },
      {
        difficulty: "hard", tag: "전체 구구단",
        prompt: "중첩 for로 2단부터 9단까지 전체 구구단을 <code>2 x 1 = 2</code> 형식으로 출력하시오.",
        io: "출력: 2 x 1 = 2 … 9 x 9 = 81",
        starter: "",
        feedbackOk: "훌륭! 외부=단(2~9), 내부=곱하는 수(1~9) 구조로 2차원 반복을 완성했어요.",
        feedbackNo: "단은 range(2,10), 곱하는 수는 range(1,10)이에요. 종료값이 10인지 확인하세요.",
        solution: `for dan in range(2, 10):
    for i in range(1, 10):
        print(dan, "x", i, "=", dan * i)`,
        stdins: [""],
      },
    ],
  },

  c2_3: {
    id: "c2_3", unit: "u2", no: "2.3", title: "while 문",
    intro: [
      "조건식이 참인 동안만 내부 명령문을 반복하고, 거짓이 되면 빠져나온다.",
      "조건에 쓰는 변수는 <b>반복 전에 미리 초기화</b>하고, 내부에서 <b>변수를 변화</b>시켜 언젠가 거짓이 되게 해야 한다(아니면 무한 반복).",
    ],
    syntax: `변수 초기화
while 조건식 :
    반복 명령문
    변수 변화   # 예: a = a + 1`,
    examples: [{
      label: "예제 30", desc: "while로 1부터 5까지 출력.",
      code: `a = 1
while a <= 5 :
    print(a)
    a = a + 1`,
      result: "1 2 3 4 5",
    }],
    problems: [
      {
        difficulty: "easy", tag: "while 기본 카운트",
        prompt: "while 문으로 1부터 5까지 한 줄에 하나씩 출력하시오.",
        io: "출력: 1 / 2 / 3 / 4 / 5 (각 줄)",
        starter: "a = 1\n",
        feedbackOk: "정답! 초기화 → 조건검사 → 출력 → 증가의 while 4단계를 잘 지켰어요.",
        feedbackNo: "변수 증가(a = a + 1)를 빠뜨리면 무한 반복돼요. 반복 안에서 변수를 꼭 변화시키세요.",
        solution: `a = 1
while a <= 5:
    print(a)
    a = a + 1`,
        stdins: [""],
      },
      {
        difficulty: "mid", tag: "누적 합",
        prompt: "while 문으로 1부터 100까지의 합을 구해 출력하시오.",
        io: "출력: 5050",
        starter: "",
        feedbackOk: "좋아요! 합 변수를 0으로 초기화하고 매 반복마다 누적했네요.",
        feedbackNo: "조건을 a <= 100으로 두어 100까지 더해지는지, 합 초깃값이 0인지 확인하세요.",
        solution: `a = 1
total = 0
while a <= 100:
    total += a
    a += 1
print(total)`,
        stdins: [""],
      },
      {
        difficulty: "hard", tag: "자릿수 분해",
        prompt: "자연수를 입력받아 각 자리 숫자의 합을 구하시오. (% 10으로 끝자리, // 10으로 자리 줄이기)",
        io: "예시: 1234 → 10 (1+2+3+4)",
        starter: "n = int(input())\n",
        feedbackOk: "훌륭! %10으로 끝자리를 떼고 //10으로 줄이며 0이 될 때까지 반복했어요.",
        feedbackNo: "끝자리는 n%10, 자리 줄이기는 n//10이에요. 조건은 n>0 동안 반복합니다.",
        solution: `n = int(input())
s = 0
while n > 0:
    s += n % 10
    n = n // 10
print(s)`,
        stdins: ["1234", "9", "100", "5050"],
      },
    ],
  },

  c2_4_5: {
    id: "c2_4_5", unit: "u2", no: "2.4·2.5", title: "무한 반복 & 반복문 제어 (break · continue)",
    intro: [
      "무한 반복은 조건 대신 <code>True</code>나 <code>1</code>을 써서 끝없이 도는 구조다. 벗어나려면 내부에서 <b>break</b>를 쓴다.",
      "<b>break</b>는 반복을 즉시 탈출, <b>continue</b>는 이번 회차만 건너뛰고 처음으로 돌아간다.",
    ],
    syntax: `while True :       # 무한 반복
    n = input()
    if n == "q" :
        break       # 즉시 탈출
    if 조건 :
        continue    # 이번 회차 건너뛰기`,
    examples: [{
      label: "예제 31·32", desc: "break(q/Q 입력 시 종료) · continue(5의 배수 합).",
      code: `# break
while 1 :
    n = input()
    if n=='q' or n=='Q' :
        break

# continue: 5의 배수 합
total = 0
for i in range(1,101) :
    if i%5!=0 : continue
    total += i`,
      result: "continue 예제 결과 → 1050",
    }],
    problems: [
      {
        difficulty: "easy", tag: "continue로 건너뛰기",
        prompt: "1부터 10까지 중 짝수는 건너뛰고 홀수만 출력하시오. (continue 사용)",
        io: "출력: 1 3 5 7 9 (각 줄)",
        starter: "",
        feedbackOk: "정답! 짝수일 때 continue로 출력을 건너뛰는 흐름을 정확히 썼어요.",
        feedbackNo: "짝수(i%2==0)일 때 continue 하도록 조건을 두었는지 확인하세요.",
        solution: `for i in range(1, 11):
    if i % 2 == 0:
        continue
    print(i)`,
        stdins: [""],
      },
      {
        difficulty: "mid", tag: "break로 첫 조건 탈출",
        prompt: "1부터 100까지 올라가며 처음 만나는 7의 배수를 출력하고 즉시 반복을 멈추시오. (break 사용)",
        io: "출력: 7",
        starter: "",
        feedbackOk: "좋아요! 조건을 만족한 순간 출력 후 break로 깔끔하게 탈출했네요.",
        feedbackNo: "7의 배수(i%7==0)를 찾으면 print 후 break 해야 첫 값만 나와요.",
        solution: `for i in range(1, 101):
    if i % 7 == 0:
        print(i)
        break`,
        stdins: [""],
      },
      {
        difficulty: "hard", tag: "무한 반복 + break (입력 합산)",
        prompt: "while True로 정수를 계속 입력받되, 0을 입력하면 종료하고 그때까지 입력한 수들의 합을 출력하시오.",
        io: "예시: 3 5 2 0 → 10",
        starter: "total = 0\n",
        feedbackOk: "훌륭! 무한 반복 안에서 종료 조건(0)을 break로 처리하는 실전 패턴을 완성했어요.",
        feedbackNo: "0을 받으면 더하기 전에 break 해야 해요. 합 변수 초기화(0)도 확인하세요.",
        solution: `total = 0
while True:
    n = int(input())
    if n == 0:
        break
    total += n
print(total)`,
        stdins: ["3\n5\n2\n0", "0", "10\n-5\n0"],
      },
    ],
  },

  /* ──────────────────── 대단원 3 — 제어 구조 프로그래밍 ──────────────────── */
  c3_1: {
    id: "c3_1", unit: "u3", no: "3.1", title: "random 모듈",
    intro: [
      "모듈은 특정 기능을 모아둔 코드 묶음이다. <code>import random</code>으로 불러오면 무작위 값을 만들 수 있다.",
      "<code>random.randint(a, b)</code>는 a 이상 b 이하의 임의의 정수를 반환한다 — <b>종료값 −1 아님!</b> (range와 다른 핵심 함정)",
    ],
    syntax: `import random
print(random.randint(1, 5))
# 1,2,3,4,5 중 하나 (5 포함)`,
    examples: [{
      label: "예제 33 발췌", desc: "1~10 중 임의의 정수 생성.",
      code: `import random
num = random.randint(1, 10)`,
      result: "1~10 중 임의의 정수",
    }],
    problems: [
      {
        difficulty: "easy", tag: "randint 기본", mode: "regex", pattern: "^[1-6]$",
        prompt: "주사위처럼 1~6 사이의 임의의 정수 하나를 출력하시오.",
        io: "출력: 1~6 중 하나",
        starter: "import random\n",
        feedbackOk: "정답! randint(1,6)이 6까지 포함한다는 점(−1 아님)을 잘 기억했어요.",
        feedbackNo: "import random 을 먼저 쓰고, randint(1, 6)은 6도 나온다는 점에 주의하세요. (출력은 1~6 한 줄)",
        solution: `import random
print(random.randint(1, 6))`,
        stdins: [""],
      },
      {
        difficulty: "mid", tag: "random + 반복", mode: "regex", pattern: "^(?:(?:[1-9]|[1-3][0-9]|4[0-5])\\n){5}(?:[1-9]|[1-3][0-9]|4[0-5])$",
        prompt: "1~45 사이의 임의의 정수 6개를 반복문으로 출력하시오. (중복 허용)",
        io: "출력: 1~45 사이 정수 6줄",
        starter: "import random\n",
        feedbackOk: "좋아요! for로 6번 반복하며 매번 새 난수를 뽑았네요.",
        feedbackNo: "randint 호출을 반복문 안에 넣어야 매번 다른 수가 나와요. (1~45 정수를 6줄 출력)",
        solution: `import random
for i in range(6):
    print(random.randint(1, 45))`,
        stdins: [""],
      },
      {
        difficulty: "hard", tag: "random + 조건 (가위바위보)", mode: "regex", pattern: "^(승|패|무)$",
        prompt: "컴퓨터가 1(가위)·2(바위)·3(보) 중 하나를 무작위로 내고, 사용자가 같은 형식으로 입력한다. 비교해 <code>승</code>/<code>패</code>/<code>무</code>를 출력하시오.",
        io: "입력 예: 1 → (난수에 따라) 승/패/무",
        starter: "import random\ncom = random.randint(1, 3)\nme = int(input())\n",
        feedbackOk: "훌륭! 난수 생성과 조건 분기를 결합한 미니 게임을 완성했어요.",
        feedbackNo: "같으면 '무', 그 외 승패는 조합별 조건으로 나눠야 해요. (1>3, 2>1, 3>2가 이김)",
        solution: `import random
com = random.randint(1, 3)
me = int(input())
if com == me:
    print("무")
elif (me==1 and com==3) or (me==2 and com==1) or (me==3 and com==2):
    print("승")
else:
    print("패")`,
        stdins: ["1"],
      },
    ],
  },

  c3_2: {
    id: "c3_2", unit: "u3", no: "3.2", title: "round() 함수",
    intro: [
      "숫자를 지정한 자릿수로 반올림한다. <code>round(수)</code>는 정수로, <code>round(수, n)</code>은 소수점 n자리로 반올림한다.",
      "파이썬은 5로 끝나면 <b>앞자리가 짝수일 때 내림</b>한다(은행가 반올림). 예: round(0.5)=0, round(1.5)=2.",
    ],
    syntax: `print(round(3.141592))      # 3
print(round(3.141592, 3))   # 3.142
print(round(0.5))           # 0
print(round(1.5))           # 2`,
    examples: [{
      label: "round 더알기", desc: "은행가 반올림 규칙 확인.",
      code: `a = 3.141592
print(round(a))      # 3
print(round(a, 3))   # 3.142
print(round(0.5))    # 0
print(round(1.5))    # 2`,
      result: "3 / 3.142 / 0 / 2",
    }],
    problems: [
      {
        difficulty: "easy", tag: "자릿수 반올림",
        prompt: "3.14159를 소수점 둘째 자리까지 반올림해 출력하시오.",
        io: "출력: 3.14",
        starter: "",
        feedbackOk: "정답! round(값, 2)로 둘째 자리까지 정확히 반올림했어요.",
        feedbackNo: "둘째 자리까지는 round(3.14159, 2) 처럼 두 번째 인자에 2를 넣어요.",
        solution: `print(round(3.14159, 2))`,
        stdins: [""],
      },
      {
        difficulty: "mid", tag: "평균 + 반올림",
        prompt: "세 과목 점수를 입력받아 평균을 소수점 첫째 자리까지 반올림해 출력하시오.",
        io: "예시: 90 85 80 → 85.0",
        starter: "a = int(input())\nb = int(input())\nc = int(input())\n",
        feedbackOk: "좋아요! 합을 3으로 나눈 평균을 round로 다듬었네요.",
        feedbackNo: "평균=합/3 을 round(평균, 1)로 감싸야 첫째 자리 반올림이 돼요.",
        solution: `a = int(input())
b = int(input())
c = int(input())
print(round((a + b + c) / 3, 1))`,
        stdins: ["90\n85\n80", "100\n100\n100", "70\n80\n95"],
      },
      {
        difficulty: "hard", tag: "계산 융합 (원 넓이)",
        prompt: "반지름 r을 입력받아 원의 넓이(3.14 × r × r)를 소수점 둘째 자리까지 반올림해 출력하시오.",
        io: "예시: 3 → 28.26",
        starter: "r = int(input())\n",
        feedbackOk: "훌륭! 계산식 결과를 round로 감싸 보기 좋은 결과를 만들었어요.",
        feedbackNo: "넓이 = 3.14*r*r 를 먼저 구하고 round(넓이, 2)로 감싸세요.",
        solution: `r = int(input())
area = 3.14 * r * r
print(round(area, 2))`,
        stdins: ["3", "5", "10"],
      },
    ],
  },

  c3_3: {
    id: "c3_3", unit: "u3", no: "3.3", title: "종합 프로젝트 — Up·Down 숫자 맞히기",
    intro: [
      "조건문·반복문·random을 모두 결합한 실전 프로그램. 컴퓨터가 정한 수를 사용자가 추측하면 업/다운 힌트를 주고, 맞히면 종료한다.",
      "핵심 결합 요소 — <code>random.randint</code>(정답 생성) · <code>for/while</code>(여러 번 시도) · <code>if·elif·else</code>(정답/업/다운) · <code>break</code>(정답 시 탈출).",
    ],
    syntax: `import random
num = random.randint(1, 10)
guess = int(input())
for i in range(10) :
    if guess == num :
        print("정답:", num); break
    elif guess < num :
        print(guess, "보다 업!")
    else :
        print(guess, "보다 다운!")
    guess = int(input())`,
    examples: [{
      label: "예제 33", desc: "Up·Down 숫자 맞히기 (변형 금지 · 원본 보존).",
      code: `import random
num = random.randint(1, 10)
guess = int(input("…"))
for i in range(10) :
    if guess == num :
        print("정답:", num)
        break
    elif guess < num :
        print(guess, "보다 업!")
    else :
        print(guess, "보다 다운!")
    guess = int(input("다시: "))`,
      result: "여러 번 추측 → 업/다운 → 정답",
    }],
    problems: [
      {
        difficulty: "easy", tag: "기회 제한 맞히기", mode: "manual",
        prompt: "1~5 사이 정답을 무작위로 정하고, 사용자가 3번 안에 입력해 맞히면 <code>정답</code>, 못 맞히면 <code>실패</code>를 출력하시오.",
        io: "대화형·난수 문제 — 직접 실행해 동작을 확인하세요. (자동 채점 대신 정답 풀이로 비교)",
        starter: "import random\nnum = random.randint(1, 5)\n",
        feedbackOk: "정답! 정해진 횟수만큼 for로 반복하고 맞히면 break 하는 구조예요.",
        feedbackNo: "3번 반복(range(3)) 안에서 비교하고, 맞으면 break·끝까지 못 맞히면 실패를 출력하세요.",
        solution: `import random
num = random.randint(1, 5)
ok = False
for i in range(3):
    g = int(input("추측: "))
    if g == num:
        print("정답")
        ok = True
        break
if not ok:
    print("실패")`,
        stdins: ["3\n1\n5"],
      },
      {
        difficulty: "mid", tag: "업·다운 힌트 (핵심 미션)", mode: "manual",
        prompt: "1~50 정답을 무작위로 정하고, while True로 계속 입력받아 정답보다 작으면 <code>업</code>, 크면 <code>다운</code>을 안내하고 맞히면 시도 횟수와 함께 종료하시오.",
        io: "대화형·난수 문제 — 직접 실행해 업/다운/정답 흐름을 확인하세요.",
        starter: "import random\nnum = random.randint(1, 50)\ncnt = 0\n",
        feedbackOk: "좋아요! random·반복·다중조건·break를 모두 결합한 업다운 게임을 완성했어요. 🎉",
        feedbackNo: "입력값 < 정답이면 '업', 크면 '다운', 같으면 break. 시도 횟수 변수도 매번 증가시키세요.",
        solution: `import random
num = random.randint(1, 50)
cnt = 0
while True:
    g = int(input())
    cnt += 1
    if g == num:
        print("정답!", cnt, "번 만에 성공")
        break
    elif g < num:
        print("업")
    else:
        print("다운")`,
        stdins: ["25\n10\n40\n30"],
      },
      {
        difficulty: "hard", tag: "메뉴형 미니 ATM", mode: "manual",
        prompt: "잔액 0원에서 시작. while True 메뉴(1 입금 / 2 출금 / 3 종료)를 반복하며, 출금 시 잔액 부족이면 거절하고, 3 선택 시 최종 잔액을 출력하고 종료하시오.",
        io: "대화형 문제 — 직접 실행해 메뉴/검증 흐름을 확인하세요.",
        starter: "balance = 0\n",
        feedbackOk: "훌륭! 무한 반복 메뉴 + 다중 조건 + 잔액 검증까지 결합한 실전 프로그램을 만들었어요.",
        feedbackNo: "메뉴별 elif 분기, 출금 시 (금액 > 잔액) 거절 조건, 3에서 break 처리를 확인하세요.",
        solution: `balance = 0
while True:
    m = int(input("1입금 2출금 3종료: "))
    if m == 1:
        balance += int(input("금액: "))
    elif m == 2:
        out = int(input("금액: "))
        if out > balance:
            print("잔액 부족")
        else:
            balance -= out
    else:
        print("최종 잔액:", balance)
        break`,
        stdins: ["1\n5000\n2\n3000\n3"],
      },
    ],
  },
};

/* ───────────────────────────── 모의고사 ───────────────────────────── */
const EXAMS = {
  m1: {
    id: "m1", unit: "u1", title: "모의고사 1 — 조건문 종합 평가",
    desc: "1.1~1.4 전 개념 종합 검증 · 5문제 · 제한시간 15분",
    minutes: 15,
    questions: [
      {
        type: "mc", tag: "독립 if문 실행 흐름 이해",
        prompt: "다음 코드의 실행 결과로 옳은 것은?",
        code: `x = 15
if x > 10 : print("A")
if x > 5  : print("B")
if x > 20 : print("C")`,
        choices: ["A 만 출력", "A, B 출력", "B 만 출력", "A, B, C 출력"],
        answer: 1,
        explain: "서로 독립된 if문 3개는 각각 판단됨. x=15 → >10:True(A), >5:True(B), >20:False(미출력).",
      },
      {
        type: "mc", tag: "문법 오류 찾기",
        prompt: "다음 코드에서 오류가 발생하는 위치와 원인은?",
        code: `score = 75
if score >= 60
    print("합격")`,
        choices: ["2행: 조건식 끝 콜론(:) 누락", "3행: 들여쓰기 오류", "1행: int 변환 누락", "오류 없음"],
        answer: 0,
        explain: "if 조건식 끝에는 반드시 콜론(:)이 있어야 한다. 누락 시 SyntaxError 발생.",
      },
      {
        type: "mc", tag: "elif 조건 검사 순서",
        prompt: "n = 80일 때 출력 결과는?",
        code: `if n>=90: print("A")
elif n>=80: print("B")
elif n>=70: print("C")
else: print("F")`,
        choices: ["A", "B", "B, C", "C"],
        answer: 1,
        explain: "elif는 앞 조건이 거짓일 때만 검사. n>=90 False → n>=80 True → B 출력 후 나머지 모두 건너뜀.",
      },
      {
        type: "code", tag: "세 수 중 최댓값 · elif 다중 조건",
        prompt: "세 정수 a, b, c를 차례로 입력받아 가장 큰 수를 출력하시오. (내장 max() 사용 금지)",
        io: "예시: 7 / 2 / 9 → 9",
        hint: "if a>=b and a>=c: → elif b>=a and b>=c: → else: 순서로 각각 비교",
        starter: "a = int(input())\nb = int(input())\nc = int(input())\n",
        solution: `a=int(input()); b=int(input()); c=int(input())
if a>=b and a>=c:
    print(a)
elif b>=a and b>=c:
    print(b)
else:
    print(c)`,
        stdins: ["7\n2\n9", "5\n5\n5", "1\n9\n3", "8\n2\n4"],
      },
      {
        type: "code", tag: "윤년 판별 · 복합 조건",
        prompt: "연도를 입력받아 윤년이면 <code>윤년</code>, 아니면 <code>평년</code>을 출력하시오. (윤년: 4의 배수 AND 100의 배수 아님, 또는 400의 배수)",
        io: "예시: 2000 → 윤년 · 1900 → 평년",
        hint: "(y%4==0 and y%100!=0) or y%400==0 → 조건식 하나로 처리",
        starter: "y = int(input())\n",
        solution: `y=int(input())
if (y%4==0 and y%100!=0) or y%400==0:
    print("윤년")
else:
    print("평년")`,
        stdins: ["2000", "1900", "2024", "2023"],
      },
    ],
  },

  m2: {
    id: "m2", unit: "u2", title: "모의고사 2 — 반복문 종합 평가",
    desc: "2.1~2.5 전 개념(for 3형식·range·중첩·while·break·continue) 종합 검증 · 5문제 · 제한시간 20분",
    minutes: 20,
    questions: [
      {
        type: "mc", tag: "range 경곗값 · 증감값",
        prompt: "<code>for i in range(1, 10, 3): print(i, end=\" \")</code> 의 출력은?",
        code: `for i in range(1, 10, 3):
    print(i, end=" ")`,
        choices: ["1 4 7", "1 4 7 10", "3 6 9", "1 3 6 9"],
        answer: 0,
        explain: "range(1,10,3): 1부터 10 미만, 3씩 증가 → 1, 4, 7. (10은 포함 안 됨)",
      },
      {
        type: "mc", tag: "중첩 for 반복 횟수 계산",
        prompt: "다음 코드에서 *가 출력되는 총 횟수는?",
        code: `for i in range(3):
    for j in range(4):
        print("*", end="")
    print()`,
        choices: ["3번", "4번", "7번", "12번"],
        answer: 3,
        explain: "외부 for 3번 × 내부 for 4번 = 12번. 결과: 3줄, 각 줄 ****",
      },
      {
        type: "code", tag: "for + range + 누적 · 홀수 합",
        prompt: "정수 n을 입력받아 1부터 n까지 홀수의 합을 출력하시오.",
        io: "예시: 10 → 25 (1+3+5+7+9)",
        hint: "range(1, n+1, 2)로 홀수만 순회, total += i로 누적",
        starter: "n = int(input())\n",
        solution: `n=int(input()); total=0
for i in range(1, n+1, 2):
    total += i
print(total)`,
        stdins: ["10", "1", "7", "100"],
      },
      {
        type: "code", tag: "while + break + continue 종합",
        prompt: "while True로 정수를 입력받아, 음수면 건너뛰고(continue), 0이면 종료(break), 양수면 누적하여 최종 합을 출력하시오.",
        io: "예시: 3 5 -2 7 0 → 15",
        hint: "입력→0이면 break→음수면 continue→양수면 total+=n 순서",
        starter: "total = 0\n",
        solution: `total=0
while True:
    n=int(input())
    if n==0: break
    if n<0: continue
    total+=n
print(total)`,
        stdins: ["3\n5\n-2\n7\n0", "0", "-1\n-2\n10\n0"],
      },
      {
        type: "code", tag: "중첩 for + 조건 · 소수 판별",
        prompt: "2부터 30 사이의 소수를 모두 한 줄에 출력하시오. (소수: 1과 자기 자신만으로 나눠지는 수)",
        io: "출력: 2 3 5 7 11 13 17 19 23 29",
        hint: "외부 for로 2~30 순회. 내부 for로 2~(n-1) 나눠 나머지 0이 없으면 소수",
        starter: "",
        solution: `for n in range(2, 31):
    if all(n%d!=0 for d in range(2,n)):
        print(n, end=" ")`,
        stdins: [""],
      },
    ],
  },

  m3: {
    id: "m3", unit: "u3", title: "모의고사 3 — 제어구조 프로그래밍 종합 평가",
    desc: "3.1~3.3 전 개념(random·round·종합) + 조건·반복 융합 능력 최종 검증 · 5문제 · 제한시간 25분",
    minutes: 25,
    questions: [
      {
        type: "mc", tag: "randint vs range 종료값 포함 여부",
        prompt: "<code>random.randint(1, 6)</code>과 <code>range(1, 6)</code>의 차이로 옳은 것은?",
        choices: ["둘 다 6을 포함하지 않는다", "randint는 6 포함, range는 미포함", "둘 다 6을 포함한다", "range는 6 포함, randint는 미포함"],
        answer: 1,
        explain: "randint(1,6) → 1~6 중 임의 정수(6 포함). range(1,6) → 1,2,3,4,5(6 미포함). 가장 자주 나오는 함정!",
      },
      {
        type: "mc", tag: "round() 은행가 반올림 규칙",
        prompt: "Python에서 <code>round(0.5)</code>와 <code>round(1.5)</code>의 결과를 올바르게 짝지은 것은?",
        choices: ["1, 2", "0, 2", "1, 1", "0, 1"],
        answer: 1,
        explain: "파이썬 round()는 '은행가 반올림': .5에서 앞자리가 짝수면 내림. 0.5→앞0(짝수)→0, 1.5→앞1(홀수)→2.",
      },
      {
        type: "code", tag: "random + for + 조건 · 주사위 시뮬레이션", mode: "regex",
        pattern: "^합=7: \\d+번 / 비율: \\d+(\\.\\d+)?%$",
        prompt: "주사위 2개를 동시에 10번 던져, 두 눈의 합이 7인 횟수와 비율(%)을 출력하시오.",
        io: "출력 예: 합=7: 3번 / 비율: 30.0%",
        hint: "각 반복마다 randint(1,6) 두 번. if a+b==7: cnt+=1. 비율=round(cnt/10*100, 1)",
        starter: "import random\ncnt = 0\n",
        solution: `import random
cnt=0
for _ in range(10):
    a=random.randint(1,6)
    b=random.randint(1,6)
    if a+b==7: cnt+=1
print(f"합=7: {cnt}번 / 비율: {round(cnt/10*100,1)}%")`,
        stdins: [""],
      },
      {
        type: "code", tag: "random + round + 반복 · 난수 평균", mode: "regex",
        pattern: "^(?:\\d+ ){4}\\d+\\n평균: \\d+(\\.\\d+)?$",
        prompt: "1~100 사이 난수 5개를 생성·출력하고, 평균을 소수 둘째 자리까지 반올림해 출력하시오.",
        io: "출력 예: 23 87 45 62 11 → 평균: 45.6",
        hint: "for로 5번 randint(1,100) 생성, print 후 total에 누적. 마지막에 round(total/5, 2)",
        starter: "import random\ntotal = 0\n",
        solution: `import random
total=0
for _ in range(5):
    n=random.randint(1,100)
    print(n, end=" "); total+=n
print(f"\\n평균: {round(total/5, 2)}")`,
        stdins: [""],
      },
      {
        type: "code", tag: "종합 프로젝트 · 예제 33 확장", mode: "manual",
        prompt: "1~20 사이 업다운 게임. 최대 10번 시도 가능. 맞히면 시도 횟수 출력, 10번 내 못 맞히면 <code>실패! 정답은 N</code>을 출력하시오.",
        io: "대화형·난수 문제 — 직접 실행해 동작을 확인하세요.",
        hint: "for i in range(10), break + success 변수 패턴. if not success: 실패 출력",
        starter: "import random\nnum = random.randint(1, 20)\nok = False\n",
        solution: `import random
num=random.randint(1,20)
ok=False
for i in range(10):
    g=int(input(f"{i+1}번: "))
    if g==num:
        print(f"정답! {i+1}번 만에 성공")
        ok=True; break
    print("업!" if g<num else "다운!")
if not ok:
    print(f"실패! 정답은 {num}")`,
        stdins: ["10\n15\n18\n19\n20"],
      },
    ],
  },
};

window.ControlLabData = { UNITS, CONCEPTS, EXAMS, DIFF };
