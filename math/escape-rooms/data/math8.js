/* 8th grade pre-algebra escape rooms — one per Math Test Center unit (same ids as tests/data/math.js). Format: see math5.js. */
(window.ROOMS=window.ROOMS||[]).push(
{id:"math8-pan1",g:"8",d:"n",t:"Real Numbers & Scientific Notation",s:"PA.N.1",name:"The Space Telescope",story:"The telescope control room locked. Write huge and tiny distances correctly to reopen it.",locks:[
["digits","Control Dials",[["√49 = ?",7],["3 × 10² has how many zeros when it is written out?",2],["√81 = ?",9]],"√49 asks which number times itself is 49."],
["word","Star Chart","IRRATIONAL","√2 and π never end or repeat as decimals. They are ___ numbers.","It has 10 letters."],
["tf","Lens Room",[["4.5 × 10³ = 4,500.",true],["√16 is irrational.",false],["0.0007 = 7 × 10⁻⁴.",true],["π is a rational number.",false]],"√16 = 4, a whole number, so it is rational."],
["seq","Planet Distances","Tap from SMALLEST to LARGEST.",["2 × 10⁻³","5 × 10⁻²","√10","6 × 10¹","1.2 × 10³"],"A negative exponent makes a number less than 1. √10 is a little more than 3."],
["mc","Exit Door",[["Write 93,000,000 in scientific notation.","9.3 × 10⁷","93 × 10⁶","9.3 × 10⁶","0.93 × 10⁸"],["Which of these numbers is irrational?","√5","√25","0.75","−3"],["√50 is between which two whole numbers?","7 and 8","6 and 7","8 and 9","25 and 26"],["(2 × 10³)(3 × 10²) = ?","6 × 10⁵","6 × 10⁶","5 × 10⁵","6 × 10¹"]],"Multiply the numbers and add the exponents."]]},

{id:"math8-paa1",g:"8",d:"a",t:"Functions",s:"PA.A.1",name:"The Vending Machine Factory",story:"Every machine gives exactly one snack for each button. Prove you know functions to escape the factory.",locks:[
["digits","Button Panel",[["f(x) = x + 5. f(2) = ?",7],["f(x) = 2x. f(3) = ?",6],["In a function, how many outputs can one input have?",1]],"Each input of a function has exactly one output."],
["word","Control Panel","FUNCTION","A rule that gives exactly one output for each input is a ___.","It has 8 letters."],
["tf","Snack Chute",[["{(1, 2), (2, 4), (3, 6)} is a function.",true],["{(1, 2), (1, 5)} is a function.",false],["The vertical line test checks whether a graph is a function.",true],["In f(x) = 3x − 1, f(0) = 1.",false]],"f(0) = 3(0) − 1 = −1."],
["seq","Output Belt","f(x) = x² − 1. Tap the outputs for x = 0, 1, 2, 3, 4 in order.",["−1","0","3","8","15"],"f(2) = 4 − 1 = 3."],
["mc","Exit Door",[["Which relation is NOT a function?","(2, 3), (2, 7)","(1, 1), (2, 2)","(0, 5), (1, 5)","(3, 1), (4, 2)"],["f(x) = 4x + 2. f(5) = ?","22","20","11","42"],["The inputs of a function are its…","domain","range","slope","outputs"],["Which equation is linear?","y = 2x + 1","y = x²","y = 2ˣ","y = 1/x"]],"Look for one input that has two different outputs."]]},

{id:"math8-paa2",g:"8",d:"a",t:"Linear Functions & Slope",s:"PA.A.2",name:"The Ski Lodge",story:"A blizzard trapped you in the ski lodge. Find the slope of every run to ski to safety.",locks:[
["digits","Lift Gate",[["y = 3x + 2. What is the slope?",3],["y = 3x + 2. What is the y-intercept?",2],["What is the slope from (0, 0) to (2, 8)?",4]],"In y = mx + b, m is the slope and b is the y-intercept."],
["word","Trail Map","SLOPE","Rise over run is the ___ of a line.","It has 5 letters."],
["tf","Snow Gauge",[["A horizontal line has a slope of 0.",true],["y = −2x + 5 slopes upward from left to right.",false],["The line through (1, 2) and (3, 6) has a slope of 2.",true],["y = 4x has a y-intercept of 0.",true]],"A negative slope goes down from left to right."],
["seq","Ski Runs","Tap the lines from LEAST to GREATEST slope.",["y = −3x + 1","y = −x","y = 4","y = 1/2x − 2","y = 2x + 5"],"y = 4 is flat, so its slope is 0."],
["mc","Exit Door",[["What is the slope between (2, 1) and (4, 7)?","3","2","6","1/3"],["Which line has a y-intercept of −4?","y = 2x − 4","y = −4x + 2","y = x + 4","y = 4x"],["A phone plan costs $20 plus $5 per month. Which equation fits?","y = 5x + 20","y = 20x + 5","y = 25x","y = 5x − 20"],["Which slope is the steepest?","−6","3","1/2","−2"]],"Rise ÷ run = (7 − 1) ÷ (4 − 2)."]]},

{id:"math8-paa3",g:"8",d:"a",t:"Multi-Step Linear Equations",s:"PA.A.3",name:"The Bank Vault",story:"The bank vault locked with you inside. Solve multi-step equations to turn the dial.",locks:[
["digits","Vault Dial",[["2(x + 1) = 10. x = ?",4],["5x − 2 = 3x + 4. x = ?",3],["3(x − 2) = x + 12. x = ?",9]],"Distribute, then get the variables on one side."],
["word","Dial Panel","SOLUTION","The value that makes an equation true is the ___.","It has 8 letters."],
["tf","Teller Window",[["x = 2 solves 3x + 1 = x + 5.",true],["x + 3 = x + 5 has one solution.",false],["2(x + 3) = 2x + 6 has infinitely many solutions.",true],["4x − 8 = 4 gives x = 1.",false]],"x + 3 can never equal x + 5, so there is no solution."],
["seq","Vault Steps","Put the steps to solve 2(x + 3) = 4x − 2 in order.",["2(x + 3) = 4x − 2","2x + 6 = 4x − 2","6 = 2x − 2","8 = 2x","x = 4"],"Distribute first."],
["mc","Exit Door",[["Solve: 6x + 4 = 2x + 24.","5","7","4","20"],["Solve: 4(x − 1) = 2(x + 3).","5","2","1","7"],["How many solutions does 3x + 2 = 3x + 2 have?","Infinitely many","One","None","Two"],["Solve: x/4 + 3 = 7.","16","1","40","4"]],"Subtract 2x from both sides, then subtract 4."]]},

{id:"math8-paa4",g:"8",d:"a",t:"Linear Inequalities",s:"PA.A.4",name:"The Theme Park Gate",story:"Every ride has a rule. Solve the inequalities to get through the gate before the park closes.",locks:[
["digits","Turnstile",[["x + 4 > 9. What is the smallest whole number that works?",6],["2x ≤ 14. What is the greatest whole number that works?",7],["−x > −3. What is the greatest whole number that works?",2]],"When you divide by a negative, flip the inequality sign."],
["word","Ride Sign","OPEN","On a number line, x > 2 uses an ___ circle at 2.","It has 4 letters."],
["tf","Height Stick",[["x ≥ 5 includes 5.",true],["−3x < 12 gives x > −4.",true],["x < 2 uses a closed circle on a number line.",false],["2x + 1 > 7 gives x > 3.",true]],"< and > use open circles. ≤ and ≥ use closed circles."],
["seq","Ride Steps","Put the steps to solve −2x + 3 > 11 in order.",["−2x + 3 > 11","−2x > 8","Divide by −2 and flip the sign","x < −4"],"Subtract 3 from both sides first."],
["mc","Exit Door",[["Solve: 3x − 2 ≥ 10.","x ≥ 4","x ≤ 4","x ≥ 8/3","x > 4"],["Solve: −4x < 20.","x > −5","x < −5","x > 5","x < 5"],["Riders must be at least 48 inches tall. Which inequality fits?","h ≥ 48","h > 48","h ≤ 48","h < 48"],["Which number is a solution to 5x + 1 < 16?","2","3","4","5"]],"At least means greater than or equal to."]]},

{id:"math8-pagm1",g:"8",d:"g",t:"The Pythagorean Theorem",s:"PA.GM.1",name:"The Ladder Factory",story:"A worker locked the factory. Find every missing side to climb out the window.",locks:[
["digits","Window Latch",[["A right triangle has legs 3 and 4. What is the hypotenuse?",5],["Legs 6 and 8 make a hypotenuse of 1_. What is the missing digit?",0],["The hypotenuse is 5 and one leg is 3. What is the other leg?",4]],"a² + b² = c²."],
["word","Blueprint","HYPOTENUSE","The longest side of a right triangle is the ___.","It has 10 letters."],
["tf","Workbench",[["5, 12, 13 is a right triangle.",true],["The hypotenuse is across from the right angle.",true],["2, 3, 4 is a right triangle.",false],["a² + b² = c² works for every triangle.",false]],"2² + 3² = 13, not 16."],
["seq","Ladder Lengths","Tap the hypotenuses from SHORTEST to LONGEST.",["legs 1 and 1","legs 3 and 4","legs 6 and 8","legs 5 and 12","legs 8 and 15"],"Square the legs, add them, then take the square root."],
["mc","Exit Door",[["A right triangle has legs 9 and 12. What is the hypotenuse?","15","21","10.5","225"],["A 10 ft ladder's base is 6 ft from a wall. How high up the wall does it reach?","8 ft","4 ft","16 ft","12 ft"],["What is the distance from (0, 0) to (3, 4)?","5","7","1","25"],["Which set of sides makes a right triangle?","7, 24, 25","5, 6, 7","4, 5, 6","2, 2, 3"]],"10² − 6² = 64, and √64 = 8."]]},

{id:"math8-pagm2",g:"8",d:"g",t:"Cylinders, Cones & Spheres",s:"PA.GM.2",name:"The Ice Cream Factory",story:"The ice cream factory's freezer locked. Fill the cones, cups and scoops to escape. Use π ≈ 3.14.",locks:[
["digits","Freezer Dial",[["A cone's volume is 1/? of a cylinder with the same base and height.",3],["A sphere with radius 1 has a volume of 4/3 π. What is the numerator of 4/3?",4],["A cylinder has a base area of 2 and a height of 4. What is its volume?",8]],"Cylinder volume = base area × height. A cone holds 1/3 of that."],
["word","Freezer Door","CYLINDER","A soup can is shaped like a ___.","It has 8 letters."],
["tf","Scoop Station",[["The volume of a cylinder is πr²h.",true],["The volume of a cone is 1/3 πr²h.",true],["A sphere has a flat base.",false],["A cylinder with r = 1 and h = 10 has a volume of about 31.4.",true]],"A sphere is round all over, with no flat base."],
["seq","Freezer Shelf","Each shape has r = 3 (and h = 3). Tap from SMALLEST to LARGEST volume.",["Cone","Half sphere","Cylinder","Sphere"],"Cone = 9π, half sphere = 18π, cylinder = 27π, sphere = 36π."],
["mc","Exit Door",[["What is the volume of a cylinder with r = 2 and h = 5? (π ≈ 3.14)","62.8","31.4","20","125.6"],["What is the volume of a cone with r = 3 and h = 4? (π ≈ 3.14)","37.68","113.04","12.56","28.26"],["What is the volume of a sphere with r = 3? (π ≈ 3.14)","113.04","37.68","28.26","339.12"],["Which formula gives the volume of a sphere?","4/3 πr³","πr²h","1/3 πr²h","2πr"]],"Cone volume = 1/3 × π × r² × h."]]},

{id:"math8-pad1",g:"8",d:"d",t:"Scatterplots & Association",s:"PA.D.1",name:"The Fitness Center",story:"The gym locked down after hours. Read the scatterplots on the wall screens to escape.",locks:[
["digits","Treadmill Screen",[["A trend line is y = 2x + 1. Predict y when x = 4.",9],["How many variables does a scatterplot compare?",2],["A trend line is y = x + 3. Predict y when x = 2.",5]],"Put the x value into the trend line."],
["word","Wall Screen","POSITIVE","When y goes up as x goes up, the association is ___.","It has 8 letters."],
["tf","Weight Rack",[["Hours studied and test scores often have a positive association.",true],["A trend line should pass through every point.",false],["Points spread out with no pattern show no association.",true],["As a car gets older, its value usually goes up.",false]],"A trend line goes through the middle of the points, not every point."],
["seq","Plot Steps","Put the steps for making and reading a scatterplot in order.",["Collect paired data","Label the axes","Plot each (x, y) point","Look for a pattern","Draw a trend line"],"Plot the points before you look for a pattern."],
["mc","Exit Door",[["As it gets warmer, hot chocolate sales drop. What is the association?","Negative","Positive","None","Positive and strong"],["A point far from the others in a scatterplot is an…","outlier","origin","intercept","slope"],["A trend line is y = 5x + 10. Predict y when x = 6.","40","21","50","60"],["Shoe size compared with favorite color most likely shows…","no association","positive association","negative association","a perfect line"]],"When one goes up and the other goes down, the association is negative."]]},

{id:"math8-pad2",g:"8",d:"d",t:"Compound Probability",s:"PA.D.2",name:"The Board Game Café",story:"The board game café locked its doors. Roll, spin and flip your way through compound probability to get out.",locks:[
["digits","Dice Tray",[["You flip 2 coins. How many outcomes are there?",4],["A shirt comes in 3 colors and 3 sizes. How many choices are there?",9],["P(rolling a 6, then another 6) = 1/3?. What is the missing digit?",6]],"Multiply the number of outcomes for each event."],
["word","Game Box","INDEPENDENT","When one event does not change the probability of another, the events are ___.","It has 11 letters."],
["tf","Spinner Table",[["Flipping a coin twice gives 4 outcomes.",true],["P(heads and rolling a 3) = 1/12.",true],["Drawing two cards without putting the first one back makes independent events.",false],["A tree diagram can show all the outcomes.",true]],"Without replacement, the first draw changes the second one."],
["seq","Probability Ladder","Tap from LEAST to MOST likely.",["Roll a 6, then a 6","Heads 3 times in a row","Heads, then heads","Any flip, then heads","Any roll, then any flip"],"Multiply the probability of each step: heads 3 times is 1/2 × 1/2 × 1/2 = 1/8."],
["mc","Exit Door",[["What is P(tails and rolling an even number)?","1/4","1/2","1/12","2/3"],["A bag has 3 red and 2 blue cubes. Draw one, put it back, and draw again. What is P(red, red)?","9/25","6/25","3/5","6/20"],["How many outfits can you make from 4 shirts and 5 pairs of pants?","20","9","45","1"],["A bag has 2 red and 2 blue cubes. Draw 2 without putting the first back. What is P(red, red)?","1/6","1/4","1/2","2/4"]],"With replacement, multiply 3/5 × 3/5."]]}
);
