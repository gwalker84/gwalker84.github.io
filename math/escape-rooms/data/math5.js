/* 5th grade math escape rooms — one per Math Test Center unit (same ids as tests/data/math.js).
   d = theme: n number, a algebra, g geometry & measurement, d data.
   Locks: [digits,name,[[clue,digit]x3],hint] [word,name,WORD,clue,hint] [tf,name,[[statement,true/false]x4],hint]
          [seq,name,intro,[items in correct order],hint] [mc,name,[[question,RIGHT,wrong,wrong,wrong]x4],hint] */
(window.ROOMS=window.ROOMS||[]).push(
{id:"math5-n1",g:"5",d:"n",t:"Decimals & Fractions",s:"5.N.1",name:"The Decimal Diner",story:"The diner's cash register jammed and locked the doors. Fix the math on the menu to get out.",locks:[
["digits","Register Keypad",[["In 3.582, which digit is in the hundredths place?",8],["Simplify 6/9. What is the new numerator?",2],["4/5 = ?/10. What number goes in the blank?",8]],"Hundredths is the second place after the decimal point. 6/9 = 2/3."],
["word","Menu Board","EQUIVALENT","Fractions that name the same amount, like 1/2 and 3/6, are ___.","It starts with E and has 10 letters."],
["tf","Tip Jar",[["0.7 is greater than 0.65.",true],["3/4 is less than 1/2.",false],["0.25 is the same as 25/100.",true],["In 4.08, the 8 is in the tenths place.",false]],"Write 0.7 as 0.70 to compare it with 0.65. In 4.08 the tenths digit is 0."],
["seq","Pie Case","Tap the numbers from LEAST to GREATEST.",["0.09","1/4","0.3","1/2","0.75"],"1/4 = 0.25 and 1/2 = 0.5."],
["mc","Exit Door",[["Which decimal equals 3/10?","0.3","3.10","0.03","30.0"],["Which fraction is in simplest form?","5/8","4/10","6/9","2/12"],["Which is 5 + 0.4 + 0.02 in standard form?","5.42","5.402","54.2","5.042"],["Which fraction is closest to the benchmark 1?","9/10","1/10","1/2","3/8"]],"Simplest form means the top and bottom share no factor except 1."]]},

{id:"math5-n2",g:"5",d:"n",t:"Multi-Digit Division",s:"5.N.2",name:"The Pizza Party Vault",story:"The pizza boxes are locked in a vault. Share them fairly with division to break out.",locks:[
["digits","Slice Counter",[["48 ÷ 6 = ?",8],["What is the remainder of 23 ÷ 4?",3],["630 ÷ 70 = ?",9]],"23 = 4 × 5 + 3. For 630 ÷ 70, think 63 ÷ 7."],
["word","Answer Board","QUOTIENT","The answer to a division problem is called the ___.","It starts with Q and has 8 letters."],
["tf","Delivery Desk",[["In 56 ÷ 7 = 8, the dividend is 56.",true],["144 ÷ 12 = 14.",false],["35 students riding in vans that hold 8 need 5 vans.",true],["The divisor is the answer to a division problem.",false]],"12 × 12 = 144. A leftover group of students still needs its own van."],
["seq","Long Division Line","Put the steps of long division in order.",["Divide","Multiply","Subtract","Bring down","Repeat or write the remainder"],"Does McDonald's Sell Burgers? Divide, Multiply, Subtract, Bring down."],
["mc","Exit Door",[["Find 864 ÷ 4.","216","206","261","226"],["What is 1,250 ÷ 25?","50","5","500","52"],["60 cookies go into bags of 7. How many bags are full?","8","9","7","10"],["Which is the best estimate for 412 ÷ 8?","50","5","500","40"]],"Estimate by rounding: 400 ÷ 8 = 50."]]},

{id:"math5-n3",g:"5",d:"n",t:"Adding & Subtracting Fractions and Decimals",s:"5.N.3",name:"The Bakery Back Room",story:"The baker locked you in with the recipe book. Measure every ingredient right to escape.",locks:[
["digits","Measuring Cups",[["1/8 + 5/8 = ?/8",6],["2.5 + 3.5 = ?",6],["7/10 − 3/10 = ?/10",4]],"With the same denominator, add or subtract only the numerators."],
["word","Recipe Card","DENOMINATOR","Before you add 1/2 and 1/3, rename them with a common ___.","It is the bottom number of a fraction."],
["tf","Oven Timer",[["1/2 + 1/4 = 3/4.",true],["0.6 + 0.5 = 0.11.",false],["3 − 1.25 = 1.75.",true],["2/3 + 1/3 = 3/6.",false]],"Line up the decimal points: 0.6 + 0.5 = 1.1."],
["seq","Cooling Rack","Tap the sums from LEAST to GREATEST.",["0.2 + 0.1","1/4 + 1/4","0.4 + 0.3","1/2 + 1/3","1 + 0.1"],"1/2 + 1/3 = 5/6, a little less than 1."],
["mc","Exit Door",[["What is 3/5 + 1/10?","7/10","4/15","4/10","3/50"],["What is 4.75 − 2.3?","2.45","2.72","2.05","2.52"],["A recipe uses 1/2 cup of milk and 1/4 cup of water. How much liquid is that?","3/4 cup","2/6 cup","1/6 cup","1 cup"],["What is 1 − 3/8?","5/8","3/8","2/8","4/8"]],"Rename fifths as tenths before you add: 3/5 = 6/10."]]},

{id:"math5-a1",g:"5",d:"a",t:"Patterns & the Coordinate Plane",s:"5.A.1",name:"The Treasure Map Room",story:"A pirate left a coded map on the wall. Plot the points and crack the patterns to escape.",locks:[
["digits","Compass Lock",[["In the point (6, 2), what is the x-coordinate?",6],["Pattern: 3, 5, 7, 9, … The rule is add ___.",2],["Rule: start at 0 and add 3. What is the 4th number?",9]],"The x-coordinate comes first. The pattern 0, 3, 6, … keeps adding 3."],
["word","Map Center","ORIGIN","The point (0, 0), where the x-axis and y-axis cross, is the ___.","It starts with O and has 6 letters."],
["tf","Spyglass",[["To plot (3, 5), move right 3 and up 5.",true],["(4, 1) and (1, 4) are the same point.",false],["The y-axis runs up and down.",true],["In the pattern 2, 4, 8, 16, the rule is add 2.",false]],"In 2, 4, 8, 16 each number doubles."],
["seq","Path of Points","Pattern: start at 5 and add 4. Tap the first five terms in order.",["5","9","13","17","21"],"5 + 4 = 9."],
["mc","Exit Door",[["Which point lies on the x-axis of the map?","(5, 0)","(0, 5)","(5, 5)","(1, 2)"],["Rule: multiply by 3, starting at 1. What is the 4th term?","27","12","9","81"],["Pattern A adds 2 (0, 2, 4). Pattern B adds 4 (0, 4, 8). Each B term is ___ the A term.","double","half","the same as","3 more than"],["Start at (2, 3) and move right 4. Where are you?","(6, 3)","(2, 7)","(6, 7)","(4, 3)"]],"Moving right changes only the x-coordinate."]]},

{id:"math5-a2",g:"5",d:"a",t:"Expressions & Equations",s:"5.A.2",name:"The Order of Operations Lab",story:"A robot guard opens the door only for students who work expressions in the right order.",locks:[
["digits","Robot Keypad",[["8 − 2 × 3 = ?",2],["(4 + 5) ÷ 3 = ?",3],["If n + 6 = 13, then n = ?",7]],"Do parentheses first, then multiply before you subtract."],
["word","Parentheses Panel","EXPRESSION","3 × (4 + 2) has numbers and operations but no equal sign. It is an ___.","It starts with E and has 10 letters."],
["tf","Circuit Board",[["10 − 4 + 2 = 8.",true],["2 + 3 × 4 = 20.",false],["In 5 × n = 30, n = 6.",true],["An equation has an equal sign.",true]],"2 + 3 × 4: multiply first, so 2 + 12 = 14."],
["seq","Power-Up Line","Put the order of operations in order.",["Parentheses","Exponents","Multiply or divide (left to right)","Add or subtract (left to right)"],"Please Excuse My Dear Aunt Sally."],
["mc","Exit Door",[["What is 18 ÷ (2 + 4)?","3","13","9","6"],["Which expression means add 5 and 3, then multiply by 2?","(5 + 3) × 2","5 + 3 × 2","5 × 3 + 2","2 + 5 × 3"],["Solve: x − 9 = 15.","24","6","15","135"],["What is 4 × 5 − 2 × 3?","14","54","42","18"]],"Do what is inside the parentheses first."]]},

{id:"math5-gm1",g:"5",d:"g",t:"Triangles & 3-D Figures",s:"5.GM.1",name:"The Pyramid Puzzle Chamber",story:"You wandered into an ancient pyramid. Name every shape on the walls to find the way out.",locks:[
["digits","Stone Tablet",[["How many faces does a cube have?",6],["How many vertices does a triangular pyramid have?",4],["How many equal sides does an equilateral triangle have?",3]],"A triangular pyramid has 3 corners on its base and 1 point on top."],
["word","Hall of Shapes","OBTUSE","A triangle with one angle greater than 90° is an ___ triangle.","It starts with O and has 6 letters."],
["tf","Torch Wall",[["A right triangle has one 90° angle.",true],["A cylinder has vertices.",false],["An isosceles triangle has at least two equal sides.",true],["A rectangular prism has 6 faces.",true]],"A cylinder has a curved surface and no corners."],
["seq","Shape Shelf","Tap the figures from FEWEST to MOST faces.",["Triangular pyramid","Triangular prism","Cube","Pentagonal prism","Hexagonal prism"],"A prism has 2 bases plus one face for each side of its base."],
["mc","Exit Door",[["Which figure has 2 circle bases and a curved surface?","Cylinder","Cone","Sphere","Prism"],["A triangle has sides 5 cm, 5 cm and 8 cm. What kind is it?","Isosceles","Equilateral","Scalene","Right"],["How many edges does a cube have?","12","8","6","10"],["Which net folds into a cube?","6 connected squares","4 triangles","2 circles and a rectangle","5 squares"]],"A cube has 6 faces, 8 vertices and 12 edges."]]},

{id:"math5-gm2",g:"5",d:"g",t:"Volume & Perimeter",s:"5.GM.2",name:"The Toy Box Warehouse",story:"You got locked in a toy warehouse after closing. Measure the boxes to open the loading dock.",locks:[
["digits","Box Scanner",[["How many unit cubes fill a 2 × 2 × 2 box?",8],["A box has a volume of 24 cubic units, length 4 and width 2. What is its height?",3],["A rectangle has an area of 20 square cm and a length of 5 cm. What is its width in cm?",4]],"Volume = length × width × height, so 4 × 2 × ? = 24."],
["word","Packing Desk","VOLUME","The amount of space inside a 3-D figure is its ___.","It is measured in cubic units."],
["tf","Conveyor Belt",[["A 3 × 4 × 5 box has a volume of 60 cubic units.",true],["Perimeter is measured in cubic units.",false],["A 6 cm by 2 cm rectangle has a perimeter of 16 cm.",true],["Area is the distance around a shape.",false]],"Perimeter is the distance around. Area covers the inside."],
["seq","Stacking Zone","Tap the boxes from SMALLEST to LARGEST volume.",["1 × 2 × 3","2 × 2 × 2","2 × 2 × 3","2 × 3 × 3","3 × 3 × 3"],"Multiply the three numbers for each box."],
["mc","Exit Door",[["Find the volume of a box 5 in × 3 in × 2 in.","30 cubic in","10 cubic in","15 cubic in","31 cubic in"],["Find the perimeter of a 7 m by 4 m garden.","22 m","28 m","11 m","14 m"],["Two boxes are 2 × 3 × 4 and 1 × 2 × 5. What is their total volume?","34 cubic units","24 cubic units","10 cubic units","17 cubic units"],["Which unit measures volume?","cubic centimeters","centimeters","square centimeters","grams"]],"Find each box's volume, then add them."]]},

{id:"math5-gm3",g:"5",d:"g",t:"Angles & Measurement",s:"5.GM.3",name:"The Clock Tower",story:"The clock tower door slammed shut. Measure angles and convert units to climb back down.",locks:[
["digits","Clock Face",[["How many feet are in 1 yard?",3],["How many cups are in 1 pint?",2],["1 kilogram = 1,000 grams. How many kilograms is 5,000 grams?",5]],"1 yard = 3 feet. 1 pint = 2 cups."],
["word","Protractor Room","PROTRACTOR","The tool used to measure an angle is a ___.","It starts with P and has 10 letters."],
["tf","Gear Room",[["An acute angle is less than 90°.",true],["A straight angle measures 90°.",false],["100 centimeters = 1 meter.",true],["12 inches = 1 yard.",false]],"A straight angle is 180°. 12 inches = 1 foot."],
["seq","Pendulum","Tap the angles from SMALLEST to LARGEST.",["Acute angle","Right angle","Obtuse angle","Straight angle","Full turn"],"Acute is less than 90°, obtuse is between 90° and 180°."],
["mc","Exit Door",[["How many inches are in 3 feet?","36","12","30","24"],["An angle measures 135°. What kind is it?","obtuse","acute","right","straight"],["How many milliliters are in 2 liters?","2,000","200","20","20,000"],["Which is the best unit for the length of a pencil?","centimeters","kilometers","liters","kilograms"]],"1 foot = 12 inches."]]},

{id:"math5-d1",g:"5",d:"d",t:"Data: Mean, Median, Mode & Graphs",s:"5.D.1",name:"The Sports Stats Locker Room",story:"The coach locked the locker room until someone reads the team stats correctly.",locks:[
["digits","Scoreboard",[["What is the mode of 2, 5, 5, 7, 9?",5],["What is the median of 1, 3, 4, 8, 9?",4],["What is the mean of 6, 8, 10?",8]],"Mean: add the numbers, then divide by how many there are."],
["word","Stats Board","RANGE","The greatest value minus the least value is the ___.","It has 5 letters."],
["tf","Locker",[["The median is the middle number when the data is in order.",true],["The mode of 4, 4, 6, 8 is 6.",false],["The range of 3, 9, 12 is 9.",true],["A line plot shows data with X marks above a number line.",true]],"The mode is the number that shows up most often."],
["seq","Bench","Put the steps for finding the median in order.",["Write down the data","Put the numbers in order","Cross off one number from each end","Keep going until you reach the middle","The middle number is the median"],"Put the numbers in order first."],
["mc","Exit Door",[["What is the mean of 10, 20, 30, 40?","25","20","30","100"],["Points scored: 12, 15, 9, 15, 20. What is the mode?","15","12","20","9"],["What is the range of 7, 2, 11, 5?","9","11","7","4"],["Which graph is best for showing change over time?","Line graph","Circle graph","Venn diagram","Tally chart"]],"Range: 11 − 2 = 9."]]}
);
