// Python lab: real Python for kids who have finished the robot puzzles. The kid types real programs
// (print, variables, math, input, if/elif/else, for and while loops, lists, functions, turtle art)
// and runs them in the browser with Skulpt (vendor/skulpt.min.js, loaded the first time a level opens).
//
// Every unit follows the PRIMM steps from computing-education research (Sentance, Waite & Kallia 2019):
//   🔮 Predict  read code and say what it will print, before running it
//   🧩 Arrange  put mixed-up lines in order (Parsons problems, Ericson et al. 2017)
//   🐞 Fix      run broken code, read the error, fix it
//   ✏️ Change   change working code to do something new
//   🛠️ Make     write a program from scratch
// Make and Fix levels are checked by running the kid's program with test inputs and comparing what it
// prints with what the model answer prints, so any correct program wins, not just one spelling of it.
// Works in the browser (window.PyLab) and in Node for tests.
(function (root) {
  const units = [
    {
      id: "pyprint", icon: "🖨️", name: "Print and text",
      lesson: "print() shows words on the screen. Words go inside quotes. Python reads your program from the top line down.",
      keys: ['print("")', "#"],
      levels: [
        { kind: "predict", code: `print("Hello, " + "Nathan")`, task: "What will this print? + glues two pieces of text together." },
        { kind: "predict", code: `print("ha" * 3)\nprint("go " * 2)`, task: "* with text repeats it. What will this print?" },
        { kind: "make", task: "Make a program that prints these two lines, exactly like this.", solution: `print("I am a coder")\nprint("Python is fun")` },
        { kind: "fix", task: "This program has a bug. Press Run, read the error, then fix it.", start: `print("Robots rock!)`, solution: `print("Robots rock!")`,
          hint: "Text needs a quote at the start AND at the end." },
        { kind: "parsons", task: "Put the lines in order so the rocket counts down, then blasts off.",
          lines: [`print("3")`, `print("2")`, `print("1")`, `print("Blast off! 🚀")`] },
        { kind: "change", task: 'Change the program so it prints a triangle with 4 rows: 1 star, then 2, 3 and 4. Use "*" * a number on each line.',
          start: `print("*" * 1)\nprint("*" * 2)`, solution: `print("*" * 1)\nprint("*" * 2)\nprint("*" * 3)\nprint("*" * 4)`,
          must: [["\\*\"\\s*\\*\\s*4|\\*'\\s*\\*\\s*4", 'Use "*" * 4 for the last row.']] },
      ],
    },
    {
      id: "pyvar", icon: "📦", name: "Variables and math",
      lesson: "A variable is a box with a name that holds a value: score = 10. You can do math with it. // divides with no remainder, and % gives the remainder.",
      keys: ["score = ", "print()", "//", "%", "**"],
      levels: [
        { kind: "predict", code: `a = 7\nb = 5\nprint(a + b * 2)`, task: "What will this print? Careful: Python does × before +, just like in math." },
        { kind: "predict", code: `score = 10\nscore = score + 5\nscore = score * 2\nprint(score)`, task: "The box called score changes. What does it hold at the end?" },
        { kind: "predict", code: `cookies = 17\nkids = 5\nprint(cookies // kids)\nprint(cookies % kids)`, task: "17 cookies shared by 5 kids. // is how many each kid gets, % is how many are left over. What will it print?" },
        { kind: "fix", task: "24 cookies, 5 kids. The program should print how many each kid gets and how many are left over. It uses the wrong math signs. Fix it!",
          start: `cookies = 24\nkids = 5\nprint("Each kid gets", cookies / kids)\nprint("Left over", cookies - kids)`,
          solution: `cookies = 24\nkids = 5\nprint("Each kid gets", cookies // kids)\nprint("Left over", cookies % kids)`,
          hint: "Use // for 'how many each' and % for 'left over'." },
        { kind: "change", task: "This prints the area of a rectangle. Add a line that also prints its perimeter (all 4 sides added up). Use the variables!",
          start: `width = 6\nheight = 4\nprint("Area:", width * height)`, solution: `width = 6\nheight = 4\nprint("Area:", width * height)\nprint("Perimeter:", 2 * width + 2 * height)`,
          must: [["print\\([^\\n]*(width|height)[^\\n]*\\)\\s*$", "Work out the perimeter from width and height, don't type the answer."]] },
        { kind: "make", task: "How many seconds are in one day? Make variables for hours (24), minutes (60) and seconds (60), multiply them, and print the answer like this. Let Python do the math: don't type 86400!",
          solution: `hours = 24\nminutes = 60\nseconds = 60\nprint("Seconds in a day:", hours * minutes * seconds)`,
          mustNot: [["86400", "Let Python work it out with * instead of typing 86400."]] },
      ],
    },
    {
      id: "pyinput", icon: "💬", name: "Input",
      lesson: "input() asks the person a question and gives back what they type, as text. int() turns text into a whole number so you can do math with it. An f-string puts variables inside text: f\"I am {age}\".",
      keys: ['input("")', "int()", 'f"{}"', "print()"],
      levels: [
        { kind: "predict", code: `name = input("What is your name? ")\nprint("Hi " + name + "!")`, inputs: ["Ethan"], task: "If you type Ethan, what will it print after the question?" },
        { kind: "predict", code: `n = 4\nprint(f"{n} cats have {n * 4} legs")`, task: "An f-string fills in the parts inside { }. What will this print?" },
        { kind: "fix", task: "This should add 1 to your age. Run it and type a number to see the bug, then fix it.",
          start: `age = input("How old are you? ")\nprint(age + 1)`, solution: `age = int(input("How old are you? "))\nprint(age + 1)`,
          tests: [["8"], ["30"]], hint: "input() gives back text. Wrap it in int( ) to make a number." },
        { kind: "make", task: "Make a doubling machine: ask for a number, then print \"Double is\" and the number times 2.",
          solution: `n = int(input("Pick a number: "))\nprint("Double is", n * 2)`, tests: [["7"], ["25"], ["0"]] },
        { kind: "make", task: "Make a times machine: ask for two numbers and print them like 6 x 7 = 42. Tip: an f-string makes this easy.",
          solution: `a = int(input("First number: "))\nb = int(input("Second number: "))\nprint(f"{a} x {b} = {a * b}")`, tests: [["6", "7"], ["12", "3"]] },
        { kind: "make", task: "Make a silly story: ask for an animal and a color, then print The (color) (animal) danced on the moon!",
          solution: `animal = input("An animal: ")\ncolor = input("A color: ")\nprint(f"The {color} {animal} danced on the moon!")`, tests: [["cat", "blue"], ["shark", "pink"]] },
      ],
    },
    {
      id: "pyif", icon: "🔀", name: "If, elif, else",
      lesson: "if runs some lines only when something is True. elif asks another question, and else catches everything left. == asks \"is it equal?\" (one = puts a value in a box). The lines inside are pushed in 4 spaces.",
      keys: ["if :", "elif :", "else:", "==", "!=", ">", "<", ">=", "and", "or"],
      levels: [
        { kind: "predict", code: `temp = 85\nif temp > 80:\n    print("Swim time")\nelse:\n    print("Jacket time")`, task: "What will this print?" },
        { kind: "predict", code: `score = 75\nif score >= 90:\n    print("Amazing")\nelif score >= 70:\n    print("Great")\nelif score >= 50:\n    print("Good")\nelse:\n    print("Keep trying")`,
          task: "Python checks each question from the top and stops at the first one that is True. What will this print?" },
        { kind: "fix", task: "The secret door should open only for the password pizza. Fix the bug.",
          start: `secret = input("Password? ")\nif secret = "pizza":\n    print("Come in!")\nelse:\n    print("Go away!")`,
          solution: `secret = input("Password? ")\nif secret == "pizza":\n    print("Come in!")\nelse:\n    print("Go away!")`, tests: [["pizza"], ["taco"]],
          hint: "To ask \"is it equal?\" use two equals signs: ==" },
        { kind: "parsons", task: "Put the lines in order (with the right push-in) so it says if a number is big or small.",
          lines: [`n = int(input("Number: "))`, `if n > 100:`, `    print("Big!")`, `else:`, `    print("Small")`], tests: [["500"], ["3"]] },
        { kind: "make", task: "Ask for a number and say if it is even or odd, like 4 is even or 7 is odd. Tip: n % 2 is 0 for even numbers.",
          solution: `n = int(input("Number: "))\nif n % 2 == 0:\n    print(n, "is even")\nelse:\n    print(n, "is odd")`, tests: [["4"], ["7"], ["0"], ["15"]] },
        { kind: "change", task: "Add an elif so a score of exactly 100 prints Perfect! (Put it first, before the other checks.)",
          start: `score = int(input("Score: "))\nif score >= 90:\n    print("Amazing")\nelif score >= 50:\n    print("Good")\nelse:\n    print("Keep trying")`,
          solution: `score = int(input("Score: "))\nif score == 100:\n    print("Perfect!")\nelif score >= 90:\n    print("Amazing")\nelif score >= 50:\n    print("Good")\nelse:\n    print("Keep trying")`,
          tests: [["100"], ["95"], ["60"], ["10"]] },
        { kind: "make", task: "Ask for two numbers. Print the bigger one, or Same if they are equal.",
          solution: `a = int(input("First: "))\nb = int(input("Second: "))\nif a > b:\n    print(a)\nelif b > a:\n    print(b)\nelse:\n    print("Same")`,
          tests: [["3", "9"], ["12", "5"], ["4", "4"]] },
      ],
    },
    {
      id: "pyfor", icon: "🔁", name: "For loops",
      lesson: "for i in range(5): repeats the lines inside 5 times, and i counts 0, 1, 2, 3, 4. range(1, 11) counts 1 to 10 (it stops just before 11). range(10, 0, -1) counts down.",
      keys: ["for i in range():", "range(1, 11)", "print()", "total = 0", "+="],
      levels: [
        { kind: "predict", code: `for i in range(3):\n    print(i)`, task: "What will this print? Remember range starts at 0 and stops before the number." },
        { kind: "predict", code: `for n in range(2, 11, 2):\n    print(n)`, task: "The third number in range is the step size. What will this print?" },
        { kind: "make", task: "Make a times-table printer! Ask for a number, then print its table from 1 to 10, like 7 x 1 = 7 up to 7 x 10 = 70.",
          solution: `n = int(input("Which table? "))\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")`, tests: [["7"], ["3"]],
          must: [["\\bfor\\b", "Use a for loop so you don't need 10 print lines."]] },
        { kind: "fix", task: "This should add up 1 + 2 + 3 + … + 10 and print 55, but it prints the wrong total. Fix it.",
          start: `total = 0\nfor i in range(1, 10):\n    total = total + i\nprint(total)`, solution: `total = 0\nfor i in range(1, 11):\n    total = total + i\nprint(total)`,
          hint: "range stops just BEFORE the second number." },
        { kind: "change", task: "This counts up. Change it to count down from 10 to 1, then print Blast off! after the loop.",
          start: `for i in range(1, 11):\n    print(i)`, solution: `for i in range(10, 0, -1):\n    print(i)\nprint("Blast off!")`,
          must: [["\\bfor\\b", "Keep the for loop."]] },
        { kind: "parsons", task: "Arrange the lines to add up only the even numbers from 2 to 20 and print the total (110).",
          lines: [`total = 0`, `for n in range(2, 21, 2):`, `    total = total + n`, `print(total)`], extra: [`    print(total)`] },
        { kind: "make", task: "Ask how many rows, then print a star triangle with that many rows. 3 rows looks like *, **, ***.",
          solution: `rows = int(input("How many rows? "))\nfor i in range(1, rows + 1):\n    print("*" * i)`, tests: [["3"], ["5"]],
          must: [["\\bfor\\b", "Use a for loop."]] },
      ],
    },
    {
      id: "pywhile", icon: "♾️", name: "While loops",
      lesson: "while keeps repeating as long as its question is True. Something inside the loop must change, or it never stops! Use it when you don't know how many times to repeat.",
      keys: ["while :", "count = 0", "+= 1", "input()", "!="],
      levels: [
        { kind: "predict", code: `n = 1\nwhile n < 20:\n    n = n * 2\nprint(n)`, task: "n doubles while it is less than 20. What does it print at the end?" },
        { kind: "fix", task: "This countdown never stops! Run it to see, then fix it so it prints 5, 4, 3, 2, 1.",
          start: `n = 5\nwhile n > 0:\n    print(n)`, solution: `n = 5\nwhile n > 0:\n    print(n)\n    n = n - 1`,
          hint: "Inside the loop, make n smaller each time: n = n - 1" },
        { kind: "make", task: "Are we there yet? Keep asking \"Are we there yet?\" until the person types yes. Then print Finally!",
          solution: `answer = input("Are we there yet? ")\nwhile answer != "yes":\n    answer = input("Are we there yet? ")\nprint("Finally!")`,
          tests: [["no", "no", "yes"], ["yes"]], must: [["\\bwhile\\b", "Use a while loop."]] },
        { kind: "make", task: "You get 1 penny on day 1, 2 on day 2, 4 on day 3, doubling every day. On which day do you first get at least 10000 pennies ($100)? Use a while loop and print Day and the number.",
          solution: `pennies = 1\nday = 1\nwhile pennies < 10000:\n    pennies = pennies * 2\n    day = day + 1\nprint("Day", day)`,
          must: [["\\bwhile\\b", "Use a while loop and let Python find the day."]], mustNot: [["Day\"?,?\\s*15\\)|\"Day 15\"", "Let the loop find the day, don't type it."]] },
        { kind: "change", task: "This guessing game has a secret number 7. Change it so it counts the guesses, and at the end prints You got it in 3 guesses! (with the real number).",
          start: `secret = 7\nguess = int(input("Guess: "))\nwhile guess != secret:\n    if guess < secret:\n        print("Too low!")\n    else:\n        print("Too high!")\n    guess = int(input("Guess: "))\nprint("You got it!")`,
          solution: `secret = 7\nguesses = 1\nguess = int(input("Guess: "))\nwhile guess != secret:\n    if guess < secret:\n        print("Too low!")\n    else:\n        print("Too high!")\n    guess = int(input("Guess: "))\n    guesses = guesses + 1\nprint(f"You got it in {guesses} guesses!")`,
          tests: [["5", "9", "7"], ["7"], ["1", "2", "3", "4", "10", "7"]], hint: "Make a variable guesses = 1 before the loop, and add 1 every time they guess again." },
      ],
    },
    {
      id: "pylist", icon: "📋", name: "Lists",
      lesson: "A list holds many values in order: pets = [\"cat\", \"dog\"]. Counting starts at 0, so pets[0] is the first one. append() adds to the end, len() says how many, and for pet in pets: visits each one.",
      keys: ['["", ""]', "[0]", ".append()", "len()", "for x in :", "sum()", "max()"],
      levels: [
        { kind: "predict", code: `pets = ["cat", "dog", "fish"]\nprint(pets[1])`, task: "Counting starts at 0! What will this print?" },
        { kind: "predict", code: `toys = ["ball", "kite"]\ntoys.append("robot")\ntoys.append("yoyo")\nprint(len(toys))\nprint(toys[-1])`, task: "[-1] means the last one. What will this print?" },
        { kind: "fix", task: "This should print the last pet, fish. Run it, read the error and fix it.",
          start: `pets = ["cat", "dog", "fish"]\nprint(pets[3])`, solution: `pets = ["cat", "dog", "fish"]\nprint(pets[2])`, hint: "3 pets means the spots are 0, 1 and 2." },
        { kind: "make", task: "Make a list of 3 foods you like, then use a for loop to print I like (food) for each one, like the example.",
          solution: `foods = ["pizza", "mango", "noodles"]\nfor food in foods:\n    print("I like", food)`, free: true,
          check: "ilike", must: [["\\bfor\\b", "Use a for loop to visit each food."], ["\\[", "Make a list with [ ]."]] },
        { kind: "make", task: "Here are some test scores. Print the total, the best score and the average (total divided by how many). Use sum(), max() and len().",
          start: `scores = [80, 95, 70, 100, 85]\n`, solution: `scores = [80, 95, 70, 100, 85]\nprint("Total:", sum(scores))\nprint("Best:", max(scores))\nprint("Average:", sum(scores) / len(scores))`,
          mustNot: [["430|86\\.0", "Let Python do the math with sum() and len()."]] },
        { kind: "make", task: "Make a shopping list: ask for 3 things with a loop, append each to a list, then print You need: and the list joined with commas, like You need: milk, eggs, bread.",
          start: `items = []\n`, solution: `items = []\nfor i in range(3):\n    item = input("Add an item: ")\n    items.append(item)\nprint("You need: " + ", ".join(items))`,
          tests: [["milk", "eggs", "bread"], ["apples", "rice", "cheese"]], hint: '", ".join(items) glues the list together with a comma between each one.',
          must: [["\\.append\\(", "Use append() to add each item to the list."]] },
      ],
    },
    {
      id: "pyfunc", icon: "🧩", name: "Functions",
      lesson: "def makes your own command. Values you pass in are parameters, like def greet(name):. return sends an answer back. Make it once, use it many times!",
      keys: ["def ():", "return ", "print()", "for i in range():"],
      levels: [
        { kind: "predict", code: `def greet(name):\n    print("Hi", name)\n\ngreet("Ethan")\ngreet("Nathan")`, task: "The function runs each time you call it. What will this print?" },
        { kind: "predict", code: `def double(n):\n    return n * 2\n\nprint(double(double(3)))`, task: "Work from the inside out. What will this print?" },
        { kind: "fix", task: "area() should give back the area, so this prints 12. It prints None instead. Fix the function.",
          start: `def area(w, h):\n    answer = w * h\n\nprint(area(3, 4))`, solution: `def area(w, h):\n    answer = w * h\n    return answer\n\nprint(area(3, 4))`,
          hint: "A function needs return to send its answer back." },
        { kind: "make", task: "Write a function square(n) that returns n times n. Then use a for loop to print the squares of 1 to 5: 1, 4, 9, 16, 25.",
          solution: `def square(n):\n    return n * n\n\nfor i in range(1, 6):\n    print(square(i))`,
          must: [["def\\s+square\\s*\\(", "Make a function called square with def square(n):"], ["return", "square should return its answer."]] },
        { kind: "make", task: "Write is_even(n) that returns True or False. The lines at the bottom will test it.",
          start: `def is_even(n):\n    \n\nprint(is_even(4))\nprint(is_even(7))\nprint(is_even(10))`,
          solution: `def is_even(n):\n    return n % 2 == 0\n\nprint(is_even(4))\nprint(is_even(7))\nprint(is_even(10))` },
        { kind: "make", task: "Write a function times_table(n) that prints the table of n from 1 to 5, like 2 x 1 = 2. Call it for 2 and then for 5.",
          solution: `def times_table(n):\n    for i in range(1, 6):\n        print(f"{n} x {i} = {n * i}")\n\ntimes_table(2)\ntimes_table(5)`,
          must: [["def\\s+times_table\\s*\\(", "Make a function called times_table with def times_table(n):"]] },
      ],
    },
    {
      id: "pyturtle", icon: "🐢", name: "Turtle art",
      turtle: true,
      lesson: "The turtle draws as it walks. t.forward(100) walks 100 steps, t.left(90) turns 90 degrees. To go all the way around a shape, the turns add up to 360! t.speed(0) makes it draw super fast.",
      keys: ["t.forward(100)", "t.left(90)", "t.right(90)", "for i in range():", 't.color("red")', "t.circle(50)", "t.speed(0)"],
      levels: [
        { kind: "change", task: "This draws a square. Change it to draw a triangle: 3 sides, and each turn is 360 ÷ 3 = 120 degrees.",
          start: `import turtle\nt = turtle.Turtle()\nt.speed(8)\nfor i in range(4):\n    t.forward(100)\n    t.left(90)`, solution: `import turtle\nt = turtle.Turtle()\nt.speed(8)\nfor i in range(3):\n    t.forward(100)\n    t.left(120)`,
          must: [["range\\(\\s*3\\s*\\)", "A triangle has 3 sides: range(3)."], ["120", "Each turn of a triangle is 120 degrees."]] },
        { kind: "make", task: "Draw a hexagon (6 sides) with a for loop. What is 360 ÷ 6? You can make the turtle a color too!",
          start: `import turtle\nt = turtle.Turtle()\nt.speed(8)\n`, solution: `import turtle\nt = turtle.Turtle()\nt.speed(8)\nt.color("blue")\nfor i in range(6):\n    t.forward(80)\n    t.left(60)`,
          must: [["range\\(\\s*6\\s*\\)", "A hexagon has 6 sides: range(6)."], ["\\b60\\b|360\\s*/\\s*6", "Each turn is 360 ÷ 6 = 60 degrees."]] },
        { kind: "make", task: "Write a function polygon(sides, size) that draws any shape. Turn 360 / sides each time. Then draw a pentagon (5) and an octagon (8).",
          start: `import turtle\nt = turtle.Turtle()\n\ndef polygon(sides, size):\n    \n\npolygon(5, 80)\npolygon(8, 50)`,
          solution: `import turtle\nt = turtle.Turtle()\n\ndef polygon(sides, size):\n    for i in range(sides):\n        t.forward(size)\n        t.left(360 / sides)\n\npolygon(5, 80)\npolygon(8, 50)`,
          must: [["360\\s*/\\s*sides", "Turn 360 / sides each time."], ["range\\(\\s*sides\\s*\\)", "Repeat range(sides) times."]] },
        { kind: "make", task: "Make a square spiral: walk a bit further each time and turn 90. Tip: t.forward(i * 5) inside for i in range(40).",
          start: `import turtle\nt = turtle.Turtle()\nt.speed(0)\n`, solution: `import turtle\nt = turtle.Turtle()\nt.speed(0)\nfor i in range(40):\n    t.forward(i * 5)\n    t.left(90)`,
          must: [["forward\\([^)]*i", "Use i in forward() so each line gets longer."]] },
        { kind: "free", task: "Free draw! Make your own picture with loops and colors. Ideas: a flower of circles (t.circle(50) then t.left(30), 12 times), a star (turn 144), or a rainbow spiral. Press Run when you like it.",
          start: `import turtle\nt = turtle.Turtle()\nt.speed(0)\ncolors = ["red", "orange", "green", "blue", "purple"]\n`,
          solution: `import turtle\nt = turtle.Turtle()\nt.speed(0)\ncolors = ["red", "orange", "green", "blue", "purple"]\nfor i in range(12):\n    t.color(colors[i % 5])\n    t.circle(50)\n    t.left(30)`,
          must: [["\\b(for|while)\\b", "Use a loop in your picture."]] },
      ],
    },
    {
      id: "pyproj", icon: "🎮", name: "Projects",
      lesson: "Real programs! Each project uses everything so far. random.randint(1, 50) picks a random whole number from 1 to 50.",
      keys: ["import random", "random.randint(1, 50)", "while :", "if :", "elif :", "else:", "input()", "int()"],
      levels: [
        { kind: "make", seed: 7, task: "Number guessing game! The computer picks a secret number from 1 to 50. Keep asking for guesses. Print Too low! or Too high!, and when they get it print You got it in 5 guesses! (with the real count).",
          start: `import random\nsecret = random.randint(1, 50)\n`,
          solution: `import random\nsecret = random.randint(1, 50)\nguesses = 0\nguess = 0\nwhile guess != secret:\n    guess = int(input("Guess: "))\n    guesses = guesses + 1\n    if guess < secret:\n        print("Too low!")\n    elif guess > secret:\n        print("Too high!")\nprint(f"You got it in {guesses} guesses!")`,
          tests: [["25", "37", "31", "34", "33", "32", "35", "36", "30", "28", "29", "26", "27", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "38", "39", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "50"]],
          hint: "Use a while loop that runs while guess != secret. Count with guesses = guesses + 1." },
        { kind: "make", task: "Times-table quiz! Ask each question in the list, like What is 6 x 7? Print Correct! or Oops, it is 42. At the end print You got 2 out of 3.",
          start: `questions = [[6, 7], [8, 9], [12, 4]]\nscore = 0\n`,
          solution: `questions = [[6, 7], [8, 9], [12, 4]]\nscore = 0\nfor q in questions:\n    a = q[0]\n    b = q[1]\n    answer = int(input(f"What is {a} x {b}? "))\n    if answer == a * b:\n        print("Correct!")\n        score = score + 1\n    else:\n        print("Oops, it is", a * b)\nprint(f"You got {score} out of {len(questions)}")`,
          tests: [["42", "72", "48"], ["42", "70", "40"], ["1", "2", "3"]], hint: "Loop with for q in questions: then q[0] and q[1] are the two numbers." },
        { kind: "make", seed: 3, task: "Rock, paper, scissors! The computer's pick is ready. Ask for yours, print Computer picked (its pick), then You win!, You lose! or Tie!",
          start: `import random\ncomputer = random.choice(["rock", "paper", "scissors"])\n`,
          solution: `import random\ncomputer = random.choice(["rock", "paper", "scissors"])\nme = input("rock, paper or scissors? ")\nprint("Computer picked", computer)\nif me == computer:\n    print("Tie!")\nelif (me == "rock" and computer == "scissors") or (me == "paper" and computer == "rock") or (me == "scissors" and computer == "paper"):\n    print("You win!")\nelse:\n    print("You lose!")`,
          tests: [["rock"], ["paper"], ["scissors"]], seeds: [3, 4, 5, 6, 8, 11], hint: "Rock beats scissors, paper beats rock, scissors beats paper. Use and / or to join questions." },
        { kind: "make", task: "Calculator! Ask for a number, then + - * or /, then another number, and print the answer. If they divide by 0, print Can't divide by 0!",
          solution: `a = float(input("First number: "))\nop = input("+ - * or / ? ")\nb = float(input("Second number: "))\nif op == "+":\n    print(a + b)\nelif op == "-":\n    print(a - b)\nelif op == "*":\n    print(a * b)\nelif op == "/":\n    if b == 0:\n        print("Can't divide by 0!")\n    else:\n        print(a / b)`,
          tests: [["6", "+", "3"], ["6", "-", "10"], ["7", "*", "8"], ["9", "/", "2"], ["5", "/", "0"]], numeric: true,
          hint: "float(input()) reads numbers with a dot too, like 2.5. Check the sign with if op == \"+\": and elif for the others." },
        { kind: "free", task: "Make your own program! A quiz about you, a story game, a pet simulator, anything. It must use input() and a loop or if, and be at least 8 lines. Run it all the way to the end to finish.",
          start: `# My own program\n`, minLines: 8,
          solution: `# My own program\nname = input("What is your name? ")\nprint("Hi", name)\nlives = 3\nwhile lives > 0:\n    answer = input("What is 9 x 9? ")\n    if answer == "81":\n        print("Yes!")\n        break\n    lives = lives - 1\n    print("Lives left:", lives)\nprint("Bye,", name)`,
          tests: [["Nathan", "80", "81"]], must: [["input\\(", "Use input() to ask the player something."], ["\\b(if|while|for)\\b", "Use a loop or an if."]] },
      ],
    },
  ];

  const KINDS = {
    predict: { icon: "🔮", name: "Predict" },
    parsons: { icon: "🧩", name: "Arrange" },
    fix: { icon: "🐞", name: "Fix" },
    change: { icon: "✏️", name: "Change" },
    make: { icon: "🛠️", name: "Make" },
    free: { icon: "🎨", name: "Create" },
  };

  // Give every level an id ("pyif-3"), a number and its unit. Progress is saved as "code-<id>".
  const levels = [];
  units.forEach((u) => u.levels.forEach((l, i) => {
    l.id = `${u.id}-${i + 1}`;
    l.num = i + 1;
    l.unit = u;
    if (l.kind === "predict") l.solution = l.code;
    if (l.kind === "parsons") l.solution = l.lines.join("\n");
    l.tests = l.tests || [l.inputs || []];
    levels.push(l);
  }));

  // ----- Running Python with Skulpt -----
  // run(Sk, code, opts) resolves to { out, error, transcript, ranOut }.
  //   opts.input: list of answers to give input(), or an async function(prompt) for a live console
  //   opts.onOut: called with each bit of printed text; opts.limit: ms of running before it stops
  //   opts.seed: makes random give the same numbers every time (for checking games)
  // Text from input() prompts is not part of out, so a kid can word their own questions.
  function run(Sk, code, opts = {}) {
    let out = "", transcript = "", ranOut = false;
    const queue = Array.isArray(opts.input) ? opts.input.slice() : null;
    const offset = opts.seed !== undefined ? 1 : 0;
    const src = opts.seed !== undefined ? `import random as __r; __r.seed(${opts.seed}); del __r\n${code}` : code;
    Sk.configure({
      output: (t) => { out += t; transcript += t; if (opts.onOut) opts.onOut(t); },
      read: (x) => {
        if (Sk.builtinFiles === undefined || Sk.builtinFiles.files[x] === undefined) throw new Error(`File not found: '${x}'`);
        return Sk.builtinFiles.files[x];
      },
      inputfun: (prompt) => {
        transcript += prompt;
        if (queue) {
          if (!queue.length) { ranOut = true; throw new (Sk.builtin.EOFError || Sk.builtin.RuntimeError)("no more answers to give input()"); }
          const a = queue.shift();
          transcript += a + "\n";
          return a;
        }
        return Promise.resolve(opts.input(prompt)).then((a) => { Sk.execStart = Date.now(); transcript += a + "\n"; return a; });
      },
      inputfunTakesPrompt: true,
      execLimit: opts.limit || 4000,
      yieldLimit: opts.yieldLimit || null,
      __future__: Sk.python3,
    });
    if (opts.turtleTarget) {
      (Sk.TurtleGraphics || (Sk.TurtleGraphics = {})).target = opts.turtleTarget;
      Sk.TurtleGraphics.width = opts.turtleSize || 400;
      Sk.TurtleGraphics.height = opts.turtleSize || 400;
    }
    // Stop button: every time the program pauses to let the screen update, see if Stop was pressed.
    Sk.pyStop = false;
    Sk.execStart = Sk.lastYield = Date.now(); // start the clock for this run (Skulpt only does it once)
    Sk.dateSet = true;
    const handlers = { "*": () => { if (Sk.pyStop) throw new Sk.builtin.KeyboardInterrupt("stopped"); } };
    return Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, src, true), handlers)
      .then(() => ({ out, transcript, ranOut }), (e) => ({ out, transcript, ranOut, error: errorInfo(e, offset) }));
  }

  // Turn a Skulpt error into { type, msg, line }.
  function errorInfo(e, offset = 0) {
    let text = e && e.toString ? e.toString() : String(e);
    let type = (e && e.tp$name) || (text.match(/^(\w+):/) || [])[1] || "Error";
    let line = 0;
    if (e && e.traceback && e.traceback.length) line = e.traceback[0].lineno;
    const m = text.match(/ on line (\d+)/);
    if (!line && m) line = Number(m[1]);
    text = text.replace(/ on line \d+$/, "").replace(/^\w+: /, "");
    if (/KeyboardInterrupt/.test(type + text)) type = "Stopped";
    return { type, msg: text, line: Math.max(0, line - offset) };
  }

  // A kid-friendly explanation of a Python error. Real coders read errors, so the real one is shown too.
  function explain(err, code) {
    const lineText = (code.split("\n")[err.line - 1] || "").trim();
    const name = (err.msg.match(/name '(\w+)' is not defined/) || [])[1];
    const opens = (s, a, b) => s.split(a).length - s.split(b).length;
    switch (err.type) {
      case "SyntaxError":
      case "IndentationError":
      case "TokenError": {
        if (/^(if|elif|while)\b/.test(lineText) && /[^=!<>]=[^=]/.test(lineText)) return "To ask \"is it equal?\" use == (two equals signs). One = puts a value in a box.";
        if (/^(if|elif|else|for|while|def)\b/.test(lineText) && !lineText.endsWith(":")) return "This line needs a colon : at the end.";
        if ((lineText.split('"').length - 1) % 2 || (lineText.split("'").length - 1) % 2) return "A quote is missing. Text needs a quote at the start AND the end.";
        if (opens(lineText, "(", ")") > 0) return "A ) is missing. Every ( needs a ) to close it.";
        if (opens(lineText, "(", ")") < 0) return "There's an extra ) on this line.";
        if (opens(lineText, "[", "]")) return "Check the [ ] brackets on this line.";
        if (/indent/i.test(err.msg) || err.type === "IndentationError") return "The spaces at the start of the line look wrong. Lines inside if, for, while and def are pushed in 4 spaces, and lines after them line up again.";
        return "Python can't read this line. Check the spelling, the quotes \" \", brackets ( ), colons : and the spaces at the start.";
      }
      case "NameError": {
        if (!name) break;
        const known = ["print", "input", "int", "float", "range", "len", "str", "sum", "max", "min", "True", "False", "None", "return", "while", "for", "elif", "else", "import", "random", "turtle"];
        const near = known.find((k) => k.toLowerCase() === name.toLowerCase() || (Math.abs(k.length - name.length) <= 1 && editDistance(k, name) === 1));
        if (near && near !== name) return `Python doesn't know ${name}. Did you mean ${near}? Capitals matter in Python.`;
        return `Python doesn't know ${name} yet. Did you spell it right? Make a variable before you use it. If it is a word to show, put it in quotes: "${name}".`;
      }
      case "TypeError":
        if (/str|concatenate/.test(err.msg) && /int|float|number/.test(err.msg)) return "You can't mix text and numbers with +. Use int( ) to turn typed text into a number, or str( ) to turn a number into text. Or use commas in print, or an f-string.";
        if (/NoneType/.test(err.msg)) return "Something gave back None (nothing). Does your function have return?";
        if (/argument/.test(err.msg)) return "A function got the wrong number of values in its ( ). Count the commas!";
        if (/not callable/.test(err.msg)) return "Something has ( ) after it but it isn't a command. Did you use a variable name like a function?";
        break;
      case "ValueError":
        if (/int\(\)|float/.test(err.msg)) return "int( ) needs a whole number, like 7. It can't turn words (or nothing) into a number.";
        break;
      case "ZeroDivisionError": return "You can't divide by zero!";
      case "IndexError": return "That list doesn't have that many things. Remember: counting starts at 0, so the last spot is one less than len().";
      case "TimeLimitError": return "Your program ran too long and was stopped. Is there a loop that never ends? Something inside the loop must change.";
      case "AttributeError": return "That thing doesn't have that command. Check the spelling after the dot.";
      case "ImportError": return "Python can't find that module. Check the spelling after import.";
      case "Stopped": return "You stopped the program.";
      case "TooMuch": return "Your program printed so much that it was stopped. Is there a loop that never ends? Something inside the loop must change.";
    }
    return "Something went wrong on this line. Read the Python error below for a clue.";
  }
  function editDistance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  // Outputs match when the lines match, ignoring spaces at the ends and blank lines at the end.
  // numeric: 9.0 and 9 count as the same (for the calculator).
  function lines(text, numeric) {
    const L = String(text).replace(/\r/g, "").split("\n").map((x) => x.replace(/\s+$/, ""));
    while (L.length && !L[L.length - 1]) L.pop();
    return numeric ? L.map((x) => x.replace(/\b(\d+)\.0\b/g, "$1")) : L;
  }
  // First line where two outputs differ, or -1.
  function firstDiff(got, want, numeric) {
    const g = lines(got, numeric), w = lines(want, numeric);
    for (let i = 0; i < Math.max(g.length, w.length); i++) if (g[i] !== w[i]) return { i, got: g[i], want: w[i] };
    return null;
  }
  // Loose match for typed predictions: case, extra spaces and quotes around the answer don't matter.
  const loose = (t) => String(t || "").trim().replace(/^["']|["']$/g, "").replace(/\s+/g, " ").toLowerCase();

  // Code rules: must / mustNot hold [regex, message] pairs. Comments don't count.
  function ruleProblem(level, code) {
    const bare = code.split("\n").map((x) => x.replace(/#.*$/, "")).join("\n");
    for (const [re, msg] of level.must || []) if (!new RegExp(re, "m").test(bare)) return msg;
    for (const [re, msg] of level.mustNot || []) if (new RegExp(re, "m").test(bare)) return msg;
    if (level.minLines) {
      const n = bare.split("\n").filter((x) => x.trim()).length;
      if (n < level.minLines) return `Make it at least ${level.minLines} lines long (you have ${n}).`;
    }
    return null;
  }

  // The checks for one level: each test is { input, seed }.
  function testsFor(level) {
    const seeds = level.seeds || (level.seed !== undefined ? [level.seed] : [undefined]);
    return level.tests.flatMap((input) => seeds.map((seed) => ({ input, seed })));
  }

  // Check a kid's program against the model answer on every test. Resolves to
  // { ok } or { ok: false, kind: "error" | "wrong" | "rule" | "ranOut", ... }.
  async function check(Sk, level, code) {
    const rule = ruleProblem(level, code);
    for (const t of testsFor(level)) {
      const want = await run(Sk, level.solution, { input: t.input, seed: t.seed });
      const got = await run(Sk, code, { input: t.input, seed: t.seed });
      if (got.ranOut && !want.ranOut) return { ok: false, kind: "ranOut", test: t, got };
      if (got.error) return { ok: false, kind: "error", error: got.error, test: t, got };
      if (level.check === "ilike") {
        const L = lines(got.out);
        if (L.length < 3 || !L.every((x) => /^I like \S/.test(x))) return { ok: false, kind: "wrong", test: t, got, want, diff: { i: 0, got: L[0], want: "I like (a food), on at least 3 lines" } };
        continue;
      }
      const diff = firstDiff(got.out, want.out, level.numeric);
      if (diff) return { ok: false, kind: "wrong", test: t, got, want, diff };
    }
    if (rule) return { ok: false, kind: "rule", msg: rule };
    return { ok: true };
  }

  const api = { units, levels, KINDS, run, check, explain, errorInfo, firstDiff, lines, loose, ruleProblem, testsFor };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  root.PyLab = api;

  // ---------------- Browser UI ----------------
  const recId = (level) => `code-${level.id}`;
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const starsHtml = (n) => [0, 1, 2].map((i) => (i < n ? "★" : '<span class="off">★</span>')).join("");
  const cheers = ["You did it!", "Real Python!", "Bug-free!", "Coder brain!", "Awesome program!", "Python pro!"];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // Load Skulpt the first time it is needed.
  let skulpt = null;
  function loadSkulpt() {
    if (skulpt) return skulpt;
    const add = (src) => new Promise((ok, bad) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = ok;
      s.onerror = () => bad(new Error(`Could not load ${src}`));
      document.head.appendChild(s);
    });
    skulpt = add("vendor/skulpt.min.js").then(() => add("vendor/skulpt-stdlib.js")).then(() => window.Sk);
    skulpt.catch(() => { skulpt = null; });
    return skulpt;
  }

  function say(text) {
    try {
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, "").replace(/_/g, " "));
      u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch (e) { /* no speech on this device */ }
  }

  // Simple Python colors for code shown on screen.
  const KW = /^(def|return|if|elif|else|for|while|in|and|or|not|import|from|as|True|False|None|break|continue|pass)$/;
  const BI = /^(print|input|int|float|str|range|len|sum|max|min|sorted|round|abs)$/;
  function highlight(code) {
    const re = /(#.*)|(f?"[^"\n]*"?|f?'[^'\n]*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g;
    let html = "", m;
    while ((m = re.exec(code))) {
      if (m[1]) html += `<span class="c">${esc(m[1])}</span>`;
      else if (m[2]) html += `<span class="s">${esc(m[2])}</span>`;
      else if (m[3]) html += `<span class="n">${m[3]}</span>`;
      else if (m[4]) html += KW.test(m[4]) ? `<span class="k">${m[4]}</span>` : BI.test(m[4]) ? `<span class="b">${m[4]}</span>` : m[4];
      else html += esc(m[5]);
    }
    return html;
  }
  const codeBlock = (code, cls = "") => `<pre class="pyl-code ${cls}">${code.split("\n").map((x, i) => `<div class="ln"><span class="no">${i + 1}</span>${highlight(x) || " "}</div>`).join("")}</pre>`;

  // The level list, shown as the third part of the Coding tab.
  function tierHtml(ctx, open) {
    const solved = (l) => !!(ctx.peek(recId(l)) || {}).bestStars;
    const next = open ? levels.find((l) => !solved(l)) : null;
    const body = units.map((u) => {
      const done = u.levels.filter(solved).length;
      const tiles = u.levels.map((l) => {
        const st = ctx.peek(recId(l));
        return `<button class="code-level ${next === l ? "is-next" : ""} ${st && st.bestStars ? "solved" : ""}" data-pyl="${l.id}" ${open ? "" : "disabled"}>
          ${next === l ? '<span class="badge next">👉 Next</span>' : ""}
          <span class="num">${l.num}</span><span class="kind">${KINDS[l.kind].icon}</span>
          <span class="stars">${starsHtml(st ? st.bestStars : 0)}</span>
        </button>`;
      }).join("");
      return `<section class="code-unit ${open ? "" : "locked"}">
        <h2><span>${u.icon}</span> ${u.name} <small>${done} / ${u.levels.length}</small></h2>
        <p class="lesson">${esc(u.lesson)} <button class="speak" data-say="${esc(u.lesson)}" aria-label="Read aloud">🔊</button></p>
        <div class="code-levels">${tiles}</div>
      </section>`;
    }).join("");
    const note = open ? "Type and run real Python: variables, input, if, loops, lists, functions, turtle art and games. 🔮 Predict · 🧩 Arrange · 🐞 Fix · ✏️ Change · 🛠️ Make"
      : "🔒 Opens when every 🚀 Real coder level has a star.";
    return `<div class="code-tier" id="tier-py"><h2 class="tier-title">🐍 Python lab</h2><p class="tier-note">${note}</p></div>${body}`;
  }
  function bindTier(el, ctx) {
    el.querySelectorAll("[data-pyl]:not([disabled])").forEach((b) => (b.onclick = () => play(levels.find((l) => l.id === b.dataset.pyl), ctx)));
  }

  // Remember what the kid typed in each level, on this device.
  const draftKey = (ctx, level) => `mq-py-${ctx.pid || "kid"}-${level.id}`;
  const loadDraft = (ctx, level) => { try { return localStorage.getItem(draftKey(ctx, level)); } catch (e) { return null; } };
  const saveDraft = (ctx, level, code) => { try { localStorage.setItem(draftKey(ctx, level), code); } catch (e) { /* storage full or blocked */ } };

  function saveResult(level, ctx, s, win, stars, missKey) {
    const rec = ctx.record(recId(level));
    rec.asked++;
    if (win) {
      rec.rounds++;
      if (s.fails === 0) rec.firstTry++;
      if (stars === 3) rec.great++;
      const firstEver = !rec.bestStars;
      rec.bestStars = Math.max(rec.bestStars, stars);
      rec.history.push({ at: new Date().toISOString(), score: stars, total: 3, runs: s.runs });
      if (rec.history.length > 50) rec.history.shift();
      ctx.save();
      return firstEver;
    }
    rec.missed[missKey] = (rec.missed[missKey] || 0) + 1;
    ctx.save();
    return false;
  }
  // 3 stars: solved with at most one miss and no help. 2: a few misses or the hint. 1: needed the answer.
  const starsFor = (s) => (s.shown ? 1 : s.fails <= 1 && !s.hinted ? 3 : s.fails <= 4 ? 2 : 1);

  function winHtml(level, s) {
    const next = levels[levels.indexOf(level) + 1];
    let text = `🎉 ${pick(cheers)}`;
    if (s.won.stars < 3) text += s.shown ? " Now try the next one on your own!" : " Try it again later for 3 stars.";
    else if (s.won.firstEver && next && next.unit !== level.unit) text += ` You finished ${level.unit.name}! Next: ${next.unit.icon} ${next.unit.name}.`;
    return `<div class="code-win pop">
      <div class="big-stars">${starsHtml(s.won.stars)}</div>
      <div class="msg">${text}</div>
      <div class="row">${next ? '<button class="btn primary" data-act="next">Next →</button>' : ""}<button class="btn" data-act="levels">All levels</button></div>
    </div>`;
  }

  function play(level, ctx) {
    ctx.enter();
    const app = ctx.app;
    app.innerHTML = `${ctx.topbar("")}<div class="pyl-loading">🐍 Getting Python ready…</div>`;
    app.querySelector('[data-act="back"]').onclick = () => ctx.leave();
    loadSkulpt().then((Sk) => screen(level, ctx, Sk), () => {
      app.querySelector(".pyl-loading").innerHTML = '😕 Python could not load. Check the internet and try again. <button class="btn" data-act="retry">Try again</button>';
      app.querySelector('[data-act="retry"]').onclick = () => play(level, ctx);
    });
  }

  function screen(level, ctx, Sk) {
    const app = ctx.app, unit = level.unit, kind = KINDS[level.kind];
    const s = { fails: 0, runs: 0, hinted: false, shown: false, won: null, msg: null, running: false, stop: null };
    s.code = level.kind === "parsons" ? null : loadDraft(ctx, level) ?? (level.start || "");
    let example = null; // what the model answer does with the first test, shown as an example

    // Parsons: the lines start shuffled in a pool; tapping moves a line into the program.
    if (level.kind === "parsons") {
      const all = level.lines.concat(level.extra || []).map((text, i) => ({ text, i }));
      let mixed;
      do { mixed = all.slice().sort(() => Math.random() - 0.5); } while (all.length > 2 && mixed.every((x, k) => x.i === k));
      s.pool = mixed;
      s.built = [];
    }

    function topHtml() {
      const st = ctx.peek(recId(level));
      return `${ctx.topbar(`<span class="pill">${unit.icon} ${level.num} / ${unit.levels.length}</span>`)}
        <div class="code-play pyl">
          <div class="goal"><span class="kind-tag">${kind.icon} ${kind.name}</span> ${esc(level.task)} <button class="speak" aria-label="Read aloud">🔊</button>${st && st.bestStars ? ` <span class="stars">${starsHtml(st.bestStars)}</span>` : ""}</div>`;
    }
    function exampleHtml() {
      if (!example || level.kind === "free" || unit.turtle || level.check) return "";
      const hasInput = level.tests[0].length > 0;
      return `<details class="py-box example" ${s.fails === 0 && !s.won ? "open" : ""}><summary>${hasInput ? "💡 Example run (what you type is in yellow)" : "🎯 Your program should print exactly:"}</summary>
        <pre class="console">${hasInput ? example.html : esc(example.out)}</pre></details>`;
    }
    function feedbackHtml() {
      let h = "";
      if (s.msg) h += `<div class="feedback ${s.msg.type} pop">${s.msg.html}</div>`;
      if (s.won) h += winHtml(level, s);
      return h;
    }
    function bindCommon() {
      app.querySelector('[data-act="back"]').onclick = () => { stopRun(); ctx.leave(); };
      app.querySelector(".goal .speak").onclick = () => say(level.task);
      const act = (a, fn) => app.querySelectorAll(`[data-act="${a}"]`).forEach((x) => (x.onclick = fn));
      act("next", () => play(levels[levels.indexOf(level) + 1], ctx));
      act("levels", () => ctx.leave());
      return act;
    }
    function stopRun() { if (s.stop) s.stop(); }
    function win() {
      const stars = starsFor(s);
      const firstEver = saveResult(level, ctx, s, true, stars);
      s.won = { stars, firstEver };
      s.msg = null;
    }
    function miss(key) {
      s.fails++;
      saveResult(level, ctx, s, false, 0, key);
    }

    // The console: shows what the program prints and asks for input() right inside it.
    function consoleRun(code, opts = {}) {
      const box = app.querySelector(".console.live");
      box.innerHTML = "";
      box.classList.add("on");
      let pending = null;
      // Printed text goes into one text node, so a loop that prints a lot can't freeze the screen.
      let plain = null, size = 0;
      const write = (t, cls) => {
        size += t.length;
        if (size > 20000) {
          if (s.stop && !s.tooMuch) { s.tooMuch = true; s.stop(); }
          return;
        }
        if (cls) {
          const span = document.createElement("span");
          span.className = cls;
          span.textContent = t;
          box.appendChild(span);
          plain = null;
        } else {
          if (!plain) { plain = document.createTextNode(""); box.appendChild(plain); }
          plain.appendData(t);
        }
        box.scrollTop = box.scrollHeight;
      };
      const ask = (prompt) => new Promise((resolve, reject) => {
        write(prompt);
        const row = document.createElement("span");
        row.className = "ask";
        row.innerHTML = '<input class="ask-in" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"><button class="btn ask-go">Enter ↵</button>';
        box.appendChild(row);
        plain = null;
        const inp = row.querySelector("input");
        const done = () => { row.remove(); write(inp.value + "\n", "typed"); pending = null; resolve(inp.value); };
        inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); done(); } };
        row.querySelector(".ask-go").onclick = done;
        pending = reject;
        setTimeout(() => inp.focus(), 30);
      });
      let turtleBox = null;
      if (unit.turtle) {
        turtleBox = app.querySelector("#pyl-turtle");
        turtleBox.innerHTML = "";
      }
      s.stopped = false;
      s.tooMuch = false;
      s.stop = () => { s.stopped = true; Sk.pyStop = true; if (pending) pending(new Sk.builtin.KeyboardInterrupt("stopped")); };
      return run(Sk, code, {
        input: opts.input || ask, onOut: (t) => write(t), limit: unit.turtle ? 30000 : 8000, yieldLimit: 50,
        turtleTarget: turtleBox ? "pyl-turtle" : null, turtleSize: turtleBox ? Math.min(400, turtleBox.clientWidth || 400) : null,
      }).then((res) => {
        s.stop = null;
        if (res.error && s.tooMuch) res.error = { type: "TooMuch", msg: "the program printed more than 20000 letters", line: res.error.line };
        else if (res.error && s.stopped) res.error = { type: "Stopped", msg: "you pressed Stop", line: 0 };
        return res;
      });
    }

    function errorHtml(err, code) {
      return `${err.line ? `<b>Line ${err.line}:</b> ` : ""}${esc(explain(err, code))}<div class="real-err">🐍 ${esc(err.type)}: ${esc(err.msg)}</div>`;
    }
    function failHtml(res, code) {
      const inputs = res.test && res.test.input.length ? ` when you type ${res.test.input.slice(0, 6).map((x) => `<code>${esc(x)}</code>`).join(", ")}${res.test.input.length > 6 ? " …" : ""}` : "";
      if (res.kind === "error") return `🐞 Your program crashed${inputs}.<br>${errorHtml(res.error, code)}`;
      if (res.kind === "rule") return `🤖 It prints the right thing! One more thing: ${esc(res.msg)}`;
      if (res.kind === "ranOut") return `🤔 Your program asked for more answers than it should${inputs}. Does it ask too many times, or does a loop never stop?`;
      const d = res.diff;
      const show = (x) => (x === undefined ? "<i>nothing</i>" : `<code>${esc(x) || "(a blank line)"}</code>`);
      return `🤔 Almost!${inputs}, line ${d.i + 1} of the output should be ${show(d.want)} but your program printed ${show(d.got)}.<br><small>Check spelling, capitals, spaces and punctuation: computers are very exact.</small>`;
    }

    // ---------- Predict ----------
    function drawPredict() {
      const want = lines(example.out);
      const ins = level.inputs || [];
      app.innerHTML = `${topHtml()}
        ${codeBlock(level.code, "big")}
        ${ins.length ? `<p class="pyl-note">When it asks, you type: ${ins.map((x) => `<code>${esc(x)}</code>`).join(", ")}</p>` : ""}
        <div class="predict">
          <b>🔮 I think it will print${want.length > 1 ? ` (${want.length} lines)` : ""}:</b>
          ${want.map((_, i) => `<input class="guess" data-i="${i}" value="${esc((s.guess || [])[i] || "")}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" ${s.won || s.revealed ? "readonly" : ""}>`).join("")}
        </div>
        ${feedbackHtml()}
        <div class="row actions">
          ${s.won || s.revealed ? "" : '<button class="btn run" data-act="check">Check my guess</button>'}
          ${s.revealed && !s.won ? '<button class="btn run" data-act="ok">Got it! ▶</button>' : ""}
        </div>
        <div class="prog-head"><b>🖥️ Output</b></div><pre class="console live"></pre>
      </div>`;
      const act = bindCommon();
      const read = () => [...app.querySelectorAll(".guess")].map((x) => x.value);
      app.querySelectorAll(".guess").forEach((x) => (x.oninput = () => { s.guess = read(); }));
      act("check", async () => {
        s.guess = read();
        if (s.guess.every((x) => !x.trim())) { app.querySelector(".guess").focus(); return; }
        s.runs++;
        const right = want.every((w, i) => loose(w) === loose(s.guess[i]));
        if (right) win();
        else {
          miss("predict");
          if (s.fails >= 2) { s.revealed = true; s.msg = { type: "hint", html: "🔍 Not quite. Watch the real output below and compare it with your guess, line by line." }; }
          else s.msg = { type: "bad", html: "🤔 Not quite. Read the code again one line at a time, then try once more." };
        }
        drawPredict();
        const res = await consoleRun(level.code, { input: (level.inputs || []).slice() });
        app.querySelectorAll(".guess").forEach((x, i) => x.classList.add(loose(want[i]) === loose(x.value) ? "right" : "wrong"));
        if (res.error) app.querySelector(".console.live").insertAdjacentHTML("beforeend", `<span class="err">${esc(res.error.type)}: ${esc(res.error.msg)}</span>`);
      });
      act("ok", () => { s.shown = true; win(); drawPredict(); consoleRun(level.code, { input: (level.inputs || []).slice() }); });
    }

    // ---------- Arrange (Parsons) ----------
    function drawParsons() {
      const lineBtn = (x, where, k) => `<button class="pline" data-where="${where}" data-k="${k}">${highlight(x.text).replace(/^( +)/, (sp) => "&nbsp;".repeat(sp.length))}</button>`;
      app.innerHTML = `${topHtml()}
        ${exampleHtml()}
        <div class="prog-head"><b>🐍 My program</b><span class="count">${s.built.length} / ${level.lines.length} lines</span></div>
        <div class="parsons built">${s.built.length ? s.built.map((x, k) => lineBtn(x, "built", k)).join("") : '<div class="empty">Tap the lines below, in order.</div>'}</div>
        <div class="prog-head"><b>🧩 Lines to use</b>${level.extra ? "<small>(one line is extra!)</small>" : ""}</div>
        <div class="parsons pool">${s.pool.map((x, k) => lineBtn(x, "pool", k)).join("")}</div>
        ${feedbackHtml()}
        <div class="row actions">
          <button class="btn run" data-act="run" ${s.built.length && !s.running ? "" : "disabled"}>▶ Run</button>
          <button class="btn" data-act="reset">Start over</button>
        </div>
        <pre class="console live"></pre>
      </div>`;
      const act = bindCommon();
      app.querySelectorAll(".pline").forEach((b) => (b.onclick = () => {
        if (s.running || s.won) return;
        const from = b.dataset.where === "pool" ? s.pool : s.built, to = from === s.pool ? s.built : s.pool;
        to.push(from.splice(Number(b.dataset.k), 1)[0]);
        s.msg = null;
        drawParsons();
      }));
      act("reset", () => { if (s.running) return; s.pool = s.pool.concat(s.built); s.built = []; s.msg = null; drawParsons(); });
      act("run", async () => {
        const code = s.built.map((x) => x.text).join("\n");
        s.running = true;
        s.runs++;
        const res = await check(Sk, level, code);
        s.running = false;
        if (res.ok) win();
        else {
          miss(res.kind);
          s.msg = { type: "bad", html: res.kind === "error" ? `🐞 Python can't run it in this order.<br>${errorHtml(res.error, code)}` : failHtml(res, code) };
          if (s.fails >= 3) s.msg.html += `<br>💡 The first line is <code>${esc(level.lines[0].trim())}</code>.`;
        }
        drawParsons();
        consoleRun(code, { input: level.tests[0].slice() });
      });
    }

    // ---------- Typing code: fix, change, make, free ----------
    function drawEditor() {
      const keys = unit.keys || [];
      const symbols = ["(", ")", '"', ":", "=", "==", "+", "-", "*", "/", "<", ">", "[", "]", ",", "_", "{", "}"];
      const hasInput = level.tests.some((t) => t.length);
      const live = level.kind === "free" || !hasInput; // no answers to type: Run also checks
      app.innerHTML = `${topHtml()}
        ${exampleHtml()}
        <div class="prog-head"><b>🐍 My Python code</b><span class="count">${s.runs ? `${s.runs} run${s.runs === 1 ? "" : "s"}` : ""}</span></div>
        <div class="code-editor pyl-editor">
          <div class="gutter"></div>
          <div class="code-area"><div class="hl"></div><pre class="colors" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea></div>
        </div>
        <div class="keys">${keys.map((k) => `<button class="key" data-key="${esc(k)}">${esc(k)}</button>`).join("")}</div>
        <div class="keys sym">${symbols.map((k) => `<button class="key small" data-key="${esc(k)}">${esc(k)}</button>`).join("")}</div>
        <div class="keys edit-keys">
          <button class="key ed" data-ed="in">⇥ Push in</button><button class="key ed" data-ed="out">⇤ Pull out</button>
          <button class="key ed" data-ed="nl">↵ New line</button><button class="key ed" data-ed="bs">⌫</button><button class="key ed" data-ed="undo">↶ Undo</button>
        </div>
        <div class="row actions">
          ${s.running ? '<button class="btn stop" data-act="stop">■ Stop</button>' : `<button class="btn run" data-act="run">▶ Run</button>${live || s.won ? "" : '<button class="btn check" data-act="check">✅ Check</button>'}`}
          ${s.fails >= 2 && level.hint && !s.hinted && !s.won ? '<button class="btn" data-act="hint">💡 Hint</button>' : ""}
          ${s.fails >= 4 && !s.shown && !s.won ? '<button class="btn" data-act="show">👀 Show an answer</button>' : ""}
          <button class="btn" data-act="reset" ${s.running ? "disabled" : ""}>Start over</button>
        </div>
        ${!live && !s.won ? '<p class="pyl-note">▶ Run tries your program: you type the answers. ✅ Check tests it with my answers.</p>' : ""}
        ${feedbackHtml()}
        ${unit.turtle ? '<div id="pyl-turtle" class="turtle-box"></div>' : ""}
        <div class="prog-head"><b>🖥️ Output</b></div><pre class="console live"></pre>
      </div>`;
      const act = bindCommon();
      const ta = app.querySelector("textarea");
      ta.value = s.code;
      if (s.caret !== undefined) ta.setSelectionRange(s.caret, s.caret);
      sync();
      ta.oninput = () => { s.code = ta.value; s.errLine = 0; saveDraft(ctx, level, s.code); sync(); };
      ta.onkeydown = (e) => keydown(e, ta);
      ["keyup", "click", "blur"].forEach((ev) => ta.addEventListener(ev, () => { s.caret = ta.selectionStart; }));
      // Buttons keep the keyboard and the cursor in the code box.
      app.querySelectorAll(".key").forEach((b) => b.addEventListener("pointerdown", (e) => e.preventDefault()));
      app.querySelectorAll(".key[data-key]").forEach((b) => (b.onclick = () => insertSnippet(ta, b.dataset.key)));
      app.querySelectorAll(".key[data-ed]").forEach((b) => (b.onclick = () => editKey(ta, b.dataset.ed)));
      act("run", () => runIt(live));
      act("check", checkIt);
      act("stop", stopRun);
      act("hint", () => { s.hinted = true; s.msg = { type: "hint", html: `💡 ${esc(level.hint)}` }; drawEditor(); });
      act("show", () => {
        s.shown = true;
        s.msg = { type: "hint", html: `👀 Here is one answer. Read it, then type it in your own way and run it.${codeBlock(level.solution, "small")}` };
        drawEditor();
      });
      act("reset", () => { s.code = level.start || ""; s.caret = s.code.length; s.msg = null; s.errLine = 0; saveDraft(ctx, level, s.code); drawEditor(); });
    }

    function sync() {
      const ta = app.querySelector("textarea");
      if (!ta) return;
      const n = Math.max(8, s.code.split("\n").length + 1);
      ta.rows = n;
      // The box grows with the longest line, so the colors under it never scroll out of line.
      const longest = Math.max(...s.code.split("\n").map((x) => x.length));
      ta.style.width = `max(100%, calc(${longest + 3}ch + 24px))`;
      app.querySelector(".colors").innerHTML = highlight(s.code) + "\n";
      app.querySelector(".gutter").innerHTML = Array.from({ length: n }, (_, k) => `<div class="${k + 1 === s.errLine ? "err" : ""}">${k + 1}</div>`).join("");
      const hl = app.querySelector(".hl");
      hl.className = `hl ${s.errLine ? "err" : ""}`;
      hl.style.setProperty("--line", Math.max(0, (s.errLine || 1) - 1));
    }
    function replace(ta, from, to, text) {
      ta.focus();
      ta.setSelectionRange(from, to);
      // execCommand keeps the browser's own undo working; setRangeText is the fallback.
      if (!document.execCommand || !document.execCommand("insertText", false, text)) {
        ta.setRangeText(text, from, to, "end");
        ta.dispatchEvent(new Event("input"));
      }
    }
    const lineStart = (t, pos) => t.lastIndexOf("\n", pos - 1) + 1;
    function indentFor(t, pos) {
      const line = t.slice(lineStart(t, pos), pos);
      return line.match(/^ */)[0].length + (line.trim().endsWith(":") ? 4 : 0);
    }
    function keydown(e, ta) {
      const t = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
      if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); replace(ta, a, b, "\n" + " ".repeat(indentFor(t, a))); }
      else if (e.key === "Tab") { e.preventDefault(); editKey(ta, e.shiftKey ? "out" : "in"); }
      else if (e.key === "Backspace" && a === b) {
        const before = t.slice(lineStart(t, a), a);
        if (before.length >= 4 && /^ +$/.test(before)) { e.preventDefault(); replace(ta, a - (before.length % 4 || 4), a, ""); }
      }
    }
    function insertSnippet(ta, snip) {
      if (s.running) return;
      const t = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
      const st = lineStart(t, a), before = t.slice(st, a);
      // A block opener like "if :" or "for i in range():" goes on its own line, with the cursor where the kid types next.
      let text = snip;
      const isLine = /:$/.test(snip) || /^(import|return)\b/.test(snip) || / = $| = 0$/.test(snip);
      if (isLine && before.trim()) text = "\n" + " ".repeat(indentFor(t, a)) + snip;
      else if (isLine && !before.length && st > 0) text = " ".repeat(indentFor(t, st - 1)) + snip;
      // Where the cursor lands: inside the first empty ( ), " ", { } or before the space in "if :".
      const spot = [/\(\)/, /""/, /\{\}/, / :$/].map((re) => { const m = snip.match(re); return m ? m.index + 1 : -1; }).filter((x) => x >= 0);
      const back = snip === "def ():" ? 3 : spot.length ? snip.length - Math.min(...spot) : 0;
      replace(ta, a, b, text);
      const at = ta.selectionStart - back;
      ta.setSelectionRange(at, at);
      s.caret = at;
    }
    function editKey(ta, kind) {
      if (s.running) return;
      const t = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
      const st = lineStart(t, a);
      if (kind === "in") replace(ta, st, st, "    ");
      else if (kind === "out") { const k = Math.min(4, t.slice(st).match(/^ */)[0].length); if (k) { replace(ta, st, st + k, ""); } }
      else if (kind === "nl") { let end = t.indexOf("\n", a); if (end < 0) end = t.length; replace(ta, end, end, "\n" + " ".repeat(indentFor(t, end))); }
      else if (kind === "bs") { if (a !== b) replace(ta, a, b, ""); else if (a > 0) replace(ta, a - 1, a, ""); }
      else if (kind === "undo") { ta.focus(); if (!document.execCommand || !document.execCommand("undo")) { /* no undo here */ } }
      s.caret = ta.selectionStart;
    }

    async function runIt(live) {
      if (s.running) return;
      s.running = true; s.msg = null; s.errLine = 0;
      const code = s.code;
      drawEditor();
      const res = await consoleRun(code);
      s.running = false;
      s.runs++;
      if (res.error && res.error.type !== "Stopped") {
        s.errLine = res.error.line;
        if (live) miss("error");
        s.msg = { type: "bad", html: errorHtml(res.error, code) };
      } else if (res.error) {
        s.msg = { type: "hint", html: "■ Stopped." };
      } else if (live) {
        if (level.kind === "free") {
          const rule = ruleProblem(level, code);
          if (rule) { miss("rule"); s.msg = { type: "hint", html: `🤖 Nice! To finish this one: ${esc(rule)}` }; } else win();
        } else {
          const r = await check(Sk, level, code);
          if (r.ok) win(); else { miss(r.kind); s.msg = { type: r.kind === "rule" ? "hint" : "bad", html: failHtml(r, code) }; if (r.error) s.errLine = r.error.line; }
        }
      }
      const out = app.querySelector(".console.live").innerHTML;
      const turtle = unit.turtle ? [...app.querySelector("#pyl-turtle").childNodes] : [];
      drawEditor();
      app.querySelector(".console.live").innerHTML = out;
      app.querySelector(".console.live").classList.add("on");
      if (unit.turtle) app.querySelector("#pyl-turtle").append(...turtle);
      if (s.won || s.msg) (app.querySelector(".code-win") || app.querySelector(".feedback")).scrollIntoView({ behavior: "smooth", block: "center" });
    }

    async function checkIt() {
      if (s.running) return;
      s.running = true;
      const code = s.code;
      const r = await check(Sk, level, code);
      s.running = false;
      s.runs++;
      s.errLine = r.error ? r.error.line : 0;
      if (r.ok) win(); else { miss(r.kind); s.msg = { type: r.kind === "rule" ? "hint" : "bad", html: failHtml(r, code) }; }
      drawEditor();
      if (r.got) {
        const box = app.querySelector(".console.live");
        box.classList.add("on");
        box.textContent = r.got.transcript;
      }
      (app.querySelector(".code-win") || app.querySelector(".feedback")).scrollIntoView({ behavior: "smooth", block: "center" });
    }

    // Work out the example run from the model answer, then draw the screen.
    const t0 = testsFor(level)[0];
    const exampleRun = unit.turtle ? Promise.resolve(null) : run(Sk, level.solution, { input: t0.input, seed: t0.seed });
    exampleRun.then((res) => {
      if (res) example = { out: res.out, html: t0.input.length ? colorAnswers(res, t0.input) : esc(res.transcript) };
      if (level.kind === "predict") drawPredict();
      else if (level.kind === "parsons") drawParsons();
      else drawEditor();
    });
  }

  // Rebuild the example transcript with the typed answers marked.
  function colorAnswers(res, inputs) {
    // Run the transcript back: each answer is followed by "\n" right after its prompt.
    let t = res.transcript, html = "", pos = 0;
    for (const a of inputs) {
      const at = t.indexOf(a + "\n", pos);
      if (at < 0) break;
      html += esc(t.slice(pos, at)) + `<span class="typed">${esc(a)}</span>\n`;
      pos = at + a.length + 1;
    }
    return html + esc(t.slice(pos));
  }

  api.tierHtml = tierHtml;
  api.bindTier = bindTier;
  api.play = play;
  api.highlight = highlight;
})(typeof window !== "undefined" ? window : globalThis);
