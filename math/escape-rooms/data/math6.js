/* 6th grade math escape rooms — one per Math Test Center unit (same ids as tests/data/math.js). Format: see math5.js. */
(window.ROOMS=window.ROOMS||[]).push(
{id:"math6-n1",g:"6",d:"n",t:"Rational Numbers & Percents",s:"6.N.1",name:"The Thermometer Station",story:"A weather station locked down in a storm. Read the numbers above and below zero to escape.",locks:[
["digits","Barometer Keypad",[["|−7| = ?",7],["What is 40% of 10?",4],["Which is greater, −5 or −1? Enter the digit without the sign.",1]],"Absolute value is the distance from 0. −1 is closer to 0, so it is greater."],
["word","Number Line Hall","OPPOSITE","5 and −5 are the same distance from 0 on different sides. Each is the ___ of the other.","It starts with O and has 8 letters."],
["tf","Wind Vane",[["−3 is less than −2.",true],["0.5 = 50%.",true],["The opposite of −8 is −8.",false],["3/4 = 34%.",false]],"3/4 = 75/100 = 75%."],
["seq","Cold Front","Tap the temperatures from COLDEST to WARMEST.",["−10°","−4°","0°","2.5°","7°"],"The farther left on the number line, the colder."],
["mc","Exit Door",[["Which percent equals 1/4?","25%","14%","40%","4%"],["Which number is between −2 and −1?","−1.5","−2.5","1.5","−0.5"],["What is |−12| + |3|?","15","9","−9","−15"],["A diver is 30 feet below sea level. Which number shows this?","−30","30","3","−3"]],"Below sea level is negative."]]},

{id:"math6-n2",g:"6",d:"n",t:"Integers, Exponents & Factors",s:"6.N.2",name:"The Prime Number Cave",story:"A cave door is sealed with number runes. Factor them to escape.",locks:[
["digits","Rune Dials",[["2³ = ?",8],["What is the GCF of 12 and 18?",6],["How many factors does 7 have?",2]],"2³ = 2 × 2 × 2. A prime number has exactly 2 factors."],
["word","Rune Wall","PRIME","A number with exactly two factors, 1 and itself, is ___.","It has 5 letters and starts with P."],
["tf","Echo Chamber",[["9 is a composite number.",true],["The LCM of 4 and 6 is 24.",false],["5² = 25.",true],["1 is a prime number.",false]],"Multiples of 4: 4, 8, 12. Multiples of 6: 6, 12."],
["seq","Crystal Path","Tap from LEAST to GREATEST.",["2²","3²","2⁴","5²","3³"],"Work out each power. 2⁴ = 16 and 3³ = 27."],
["mc","Exit Door",[["What is the prime factorization of 20?","2 × 2 × 5","4 × 5","2 × 10","2 × 5"],["What is the least common multiple of 3 and 5?","15","8","1","35"],["What is 10³?","1,000","30","100","10,000"],["Which cave rune shows a prime number?","13","15","21","27"]],"Break 20 into prime factors only: 20 = 2 × 10 = 2 × 2 × 5."]]},

{id:"math6-n3",g:"6",d:"n",t:"Ratios, Rates & Percents",s:"6.N.3",name:"The Smoothie Shop",story:"The smoothie shop's blenders locked the doors. Mix every recipe in the right ratio to get out.",locks:[
["digits","Blender Buttons",[["A recipe uses 3 cups of fruit for every 1 cup of yogurt. How many cups of fruit go with 3 cups of yogurt?",9],["4 smoothies cost $12. How many dollars is 1 smoothie?",3],["50% of 14 = ?",7]],"Multiply both parts of a ratio by the same number."],
["word","Recipe Card","RATIO","A comparison of two amounts, like 2 bananas to 3 strawberries, is a ___.","It has 5 letters."],
["tf","Cash Register",[["2:3 is equivalent to 4:6.",true],["A unit rate compares an amount to 1 unit.",true],["60 miles in 2 hours is 20 miles per hour.",false],["25% of 80 is 20.",true]],"60 ÷ 2 = 30 miles per hour."],
["seq","Price Board","Tap the deals from BEST (cheapest per smoothie) to WORST.",["5 for $10","3 for $7.50","2 for $6","1 for $3.50"],"Divide each price by the number of smoothies."],
["mc","Exit Door",[["Which ratio is equivalent to 4:10?","2:5","4:5","1:10","10:4"],["A car goes 150 miles in 3 hours. What is the unit rate?","50 miles per hour","45 miles per hour","150 miles per hour","3 miles per hour"],["What is 30% of 50?","15","30","20","35"],["The ratio of red to blue marbles is 3:5. There are 15 blue. How many are red?","9","3","25","8"]],"5 × 3 = 15, so multiply the 3 by 3 too."]]},

{id:"math6-n4",g:"6",d:"n",t:"Fraction & Decimal Operations",s:"6.N.4",name:"The Fabric Shop",story:"You are locked in the fabric shop at closing time. Cut every piece the right size to escape.",locks:[
["digits","Cutting Dials",[["1/2 × 8 = ?",4],["3 ÷ 1/3 = ?",9],["0.4 × 5 = ?",2]],"Dividing by 1/3 is the same as multiplying by 3."],
["word","Cutting Table","RECIPROCAL","Flip 2/3 to get 3/2. 3/2 is the ___ of 2/3.","It starts with R and has 10 letters."],
["tf","Sewing Machine",[["2/3 × 3/4 = 1/2.",true],["1/2 ÷ 1/4 = 1/8.",false],["1.5 × 4 = 6.",true],["7.2 ÷ 0.9 = 8.",true]],"1/2 ÷ 1/4 asks how many quarters fit in a half. The answer is 2."],
["seq","Ribbon Rack","Tap from LEAST to GREATEST.",["1/2 × 1/2","0.3 × 2","3/4 × 1","1 ÷ 1/2","2.5 × 2"],"1/2 × 1/2 = 1/4 and 1 ÷ 1/2 = 2."],
["mc","Exit Door",[["What is 3/5 × 10?","6","30","3","50"],["What is 2/3 ÷ 1/6?","4","1/9","2/18","3"],["What is 4.5 + 2.75?","7.25","6.25","7.75","6.8"],["A 6-yard ribbon is cut into pieces 3/4 yard long. How many pieces?","8","4","2","24"]],"To divide by a fraction, multiply by its reciprocal."]]},

{id:"math6-a1",g:"6",d:"a",t:"Variables, Tables & Graphs",s:"6.A.1",name:"The Arcade",story:"The arcade machines locked you in. Find the rule behind every table to win your way out.",locks:[
["digits","Token Slot",[["y = x + 4. When x = 3, y = ?",7],["y = 2x. When x = 4, y = ?",8],["A table has x = 1, 2, 3 and y = 5, 10, 15. The rule is y = ?x.",5]],"Put the x value into the rule."],
["word","Prize Counter","VARIABLE","A letter that stands for a number that can change is a ___.","It starts with V and has 8 letters."],
["tf","Claw Machine",[["In y = 3x, if x = 2 then y = 6.",true],["In the point (2, 7), 7 is the x-value.",false],["A table of x and y values can be graphed as points.",true],["In y = x − 1, when x = 5, y = 6.",false]],"In (2, 7), the x-value comes first."],
["seq","High Score Board","Rule: y = 3x + 1. Tap the y-values for x = 0, 1, 2, 3, 4 in order.",["1","4","7","10","13"],"When x = 0, y = 3(0) + 1 = 1."],
["mc","Exit Door",[["Tickets cost $4 each. Which equation shows the cost c for t tickets?","c = 4t","c = t + 4","t = 4c","c = 4 + t + 4"],["In c = 4t, which is the independent variable?","t","c","4","the equal sign"],["x: 2, 4, 6 and y: 1, 2, 3. Which rule fits?","y = x ÷ 2","y = 2x","y = x − 1","y = x + 1"],["Which point is on the graph of y = x + 2?","(1, 3)","(3, 1)","(2, 2)","(0, 0)"]],"Try each x in the rule and see if you get the y."]]},

{id:"math6-a2",g:"6",d:"a",t:"Equivalent Expressions",s:"6.A.2",name:"The Mirror Maze",story:"Every mirror shows the same expression in a different form. Match them to find the exit.",locks:[
["digits","Mirror Code",[["3(x + 2) = 3x + ?",6],["2x + 5x = ?x",7],["Evaluate 4(2) − 3.",5]],"Distribute: multiply the 3 by both the x and the 2."],
["word","Like Terms Hall","DISTRIBUTIVE","5(x + 1) = 5x + 5 uses the ___ property.","It starts with D and has 12 letters."],
["tf","Funhouse Glass",[["2(a + 4) = 2a + 8.",true],["3x + 2 = 5x.",false],["x + x + x = 3x.",true],["4y − y = 4.",false]],"3x and 2 are not like terms, so they cannot be combined."],
["seq","Simplify Steps","Put the steps to simplify 2(x + 3) + x in order.",["2(x + 3) + x","2x + 6 + x","2x + x + 6","3x + 6"],"Distribute first, then combine like terms."],
["mc","Exit Door",[["Which is equivalent to 6x + 9?","3(2x + 3)","6(x + 9)","15x","3(2x + 9)"],["Simplify 5a + 2b + 3a.","8a + 2b","10ab","5a + 5b","8a + 2"],["Which expression equals 4(n − 2)?","4n − 8","4n − 2","n − 8","4n + 8"],["What is the coefficient in 7m?","7","m","1","7m"]],"Factor 3 out of both terms of 6x + 9."]]},

{id:"math6-a3",g:"6",d:"a",t:"Equations & Inequalities",s:"6.A.3",name:"The Balance Bridge",story:"A rope bridge stays up only if both sides balance. Solve each equation to cross.",locks:[
["digits","Scale Lock",[["x + 5 = 9. x = ?",4],["3x = 21. x = ?",7],["x ÷ 2 = 4. x = ?",8]],"Do the opposite operation to both sides."],
["word","Bridge Sign","INEQUALITY","x > 3 is not an equation. It is an ___.","It has 10 letters."],
["tf","Rope Knots",[["x = 6 is a solution to x − 2 = 4.",true],["x = 2 is a solution to x > 5.",false],["To solve 4x = 20, divide both sides by 4.",true],["x ≤ 3 means x can equal 3.",true]],"Is 2 greater than 5?"],
["seq","Plank Path","Tap the equations from LEAST to GREATEST solution.",["x + 1 = 3","2x = 8","x − 4 = 2","x ÷ 2 = 4","3x = 27"],"Solve each equation first."],
["mc","Exit Door",[["Solve: y − 12 = 30.","42","18","360","2.5"],["Solve: 5n = 45.","9","40","50","225"],["Which number is a solution to x < 4?","3","4","5","6"],["Sam has some cards. With 8 more he has 20. Which equation fits?","c + 8 = 20","8c = 20","c − 8 = 20","c + 20 = 8"]],"Undo subtracting 12 by adding 12 to both sides."]]},

{id:"math6-gm1",g:"6",d:"g",t:"Transformations & Symmetry",s:"6.GM.1",name:"The Kaleidoscope Room",story:"Shapes spin, slide and flip on every wall. Track them to unlock the door.",locks:[
["digits","Prism Lock",[["How many lines of symmetry does a square have?",4],["(2, 3) slides right 5. What is the new x-coordinate?",7],["How many lines of symmetry does the letter A have?",1]],"A square has 2 diagonal lines of symmetry and 2 straight ones."],
["word","Mirror Panel","REFLECTION","A flip over a line is a ___.","It starts with R and has 10 letters."],
["tf","Color Wheel",[["A translation slides a figure without turning it.",true],["A rotation changes the size of a figure.",false],["Reflecting over the y-axis changes (3, 2) to (−3, 2).",true],["A circle has exactly 2 lines of symmetry.",false]],"A circle has endless lines of symmetry."],
["seq","Spin Wheel","Tap the turns from SMALLEST to LARGEST.",["1/8 turn","1/4 turn","1/2 turn","3/4 turn","Full turn"],"A 1/4 turn is 90° and a 1/2 turn is 180°."],
["mc","Exit Door",[["Which transformation turns a figure around a point?","Rotation","Reflection","Translation","Dilation"],["Reflect (4, −1) over the x-axis.","(4, 1)","(−4, −1)","(−4, 1)","(1, 4)"],["Translate (1, 1) up 3.","(1, 4)","(4, 1)","(1, −2)","(3, 3)"],["Which letter has a horizontal line of symmetry?","B","F","G","J"]],"Over the x-axis, only the y-coordinate changes sign."]]},

{id:"math6-gm2",g:"6",d:"g",t:"Area of Polygons",s:"6.GM.2",name:"The Garden Maze",story:"The gardener locked the gate. Find the area of every flower bed to get out.",locks:[
["digits","Gate Code",[["What is the area of a 3 by 3 square?",9],["A triangle has base 4 and height 3. What is its area?",6],["A parallelogram has area 10 and base 5. What is its height?",2]],"Triangle area = 1/2 × base × height."],
["word","Garden Plan","PARALLELOGRAM","Area = base × height for this four-sided shape with two pairs of parallel sides.","It starts with P and has 13 letters."],
["tf","Sprinkler",[["A triangle with base 10 and height 6 has an area of 30.",true],["Area is measured in square units.",true],["A 5 by 4 rectangle has an area of 18.",false],["Two triangles with area 6 each can make a rectangle with area 12.",true]],"5 × 4 = 20."],
["seq","Flower Beds","Tap from SMALLEST to LARGEST area.",["Triangle: base 2, height 3","Square: side 2","Rectangle: 3 by 2","Triangle: base 4, height 4","Parallelogram: base 5, height 2"],"For a triangle, halve base × height."],
["mc","Exit Door",[["What is the area of a triangle with base 8 and height 5?","20","40","13","26"],["What is the area of a parallelogram with base 7 and height 3?","21","10","20","42"],["A rectangle is 9 ft by 4 ft. What is its area?","36 square ft","26 ft","13 square ft","36 ft"],["A shape is a 4 × 4 square plus a triangle with base 4 and height 2. What is its area?","20","24","16","18"]],"Split the shape into parts and add their areas."]]},

{id:"math6-gm3",g:"6",d:"g",t:"Angle Relationships",s:"6.GM.3",name:"The Laser Vault",story:"Lasers crisscross the vault. Find every missing angle to shut them off.",locks:[
["digits","Laser Grid",[["How many angles does a triangle have?",3],["A triangle's angles add to 180°. Two of them are 90° and 85°. How many degrees is the third?",5],["Complementary angles add to 90°. One is 81°. How many degrees is the other?",9]],"180 − 90 − 85 = 5."],
["word","Laser Panel","SUPPLEMENTARY","Two angles that add up to 180° are ___.","It has 13 letters."],
["tf","Mirror Beam",[["Vertical angles are equal.",true],["Complementary angles add to 180°.",false],["Angles on a straight line add to 180°.",true],["A triangle can have two right angles.",false]],"Complementary angles add to 90°."],
["seq","Beam Order","Tap from SMALLEST to LARGEST angle.",["Complement of 60°","Complement of 30°","Supplement of 100°","Supplement of 50°"],"Complement: subtract from 90°. Supplement: subtract from 180°."],
["mc","Exit Door",[["Two angles are supplementary. One is 65°. What is the other?","115°","25°","35°","295°"],["Two vertical angles are formed. One is 48°. What is the other?","48°","42°","132°","96°"],["A triangle has angles of 50° and 60°. What is the third?","70°","80°","110°","90°"],["What is the complement of 37°?","53°","143°","63°","37°"]],"Subtract from 180° for supplementary angles."]]},

{id:"math6-gm4",g:"6",d:"g",t:"Measurement Conversions",s:"6.GM.4",name:"The Moving Truck",story:"You are locked in a moving truck full of boxes. Convert the labels to open the back door.",locks:[
["digits","Truck Lock",[["How many quarts are in 1 gallon?",4],["How many feet are in 2 yards?",6],["3,000 meters = ? kilometers",3]],"1 gallon = 4 quarts. 1 yard = 3 feet."],
["word","Label Desk","CONVERSION","Changing 24 inches to 2 feet is a unit ___.","It has 10 letters."],
["tf","Dolly",[["48 ounces = 3 pounds.",true],["5 meters = 50 centimeters.",false],["2 hours = 120 minutes.",true],["1 mile = 5,280 feet.",true]],"1 meter = 100 centimeters."],
["seq","Box Stack","Tap the lengths from SHORTEST to LONGEST.",["10 inches","1 foot","20 inches","2 feet","1 yard"],"Change everything to inches."],
["mc","Exit Door",[["How many ounces are in 2 pounds?","32","16","24","20"],["How many centimeters are in 4.5 meters?","450","45","4,500","0.045"],["How many cups are in 1 quart?","4","2","8","3"],["A box weighs 2,500 grams. That is…","2.5 kilograms","25 kilograms","250 kilograms","0.25 kilograms"]],"1 pound = 16 ounces."]]},

{id:"math6-d1",g:"6",d:"d",t:"Measures of Center",s:"6.D.1",name:"The Science Fair Judges' Room",story:"The judges' scorecards are locked in a safe. Find the centers of the data to open it.",locks:[
["digits","Safe Dial",[["What is the mean of 4, 6, 8?",6],["What is the median of 2, 3, 9, 9, 10?",9],["What is the mode of 1, 1, 2, 3?",1]],"The median is the middle value once the data is in order."],
["word","Scorecard","OUTLIER","A value far away from the rest of the data is an ___.","It has 7 letters."],
["tf","Ribbon Board",[["The mean of 5, 5, 5 is 5.",true],["An outlier can change the mean a lot.",true],["The median of 1, 2, 3, 4 is 2.",false],["The range of 2, 8, 10 is 6.",false]],"With an even count, the median is halfway between the two middle numbers. Range = greatest − least."],
["seq","Judge's Steps","Put the steps for finding the mean in order.",["Collect the data","Add all the values","Count the values","Divide the sum by the count"],"Add first, then divide."],
["mc","Exit Door",[["What is the mean of 3, 7, 8, 10, 12?","8","7","40","9"],["What is the median of 15, 9, 12, 20, 11?","12","11","15","13.4"],["Data: 2, 3, 3, 4, 50. Which measure best describes the center?","median","mean","range","maximum"],["What is the median of 4, 6, 8, 10?","7","6","8","28"]],"Put 15, 9, 12, 20, 11 in order first."]]},

{id:"math6-d2",g:"6",d:"d",t:"Probability",s:"6.D.2",name:"The Game Show Stage",story:"The game show lights went out and the stage doors locked. Answer the probability round to escape.",locks:[
["digits","Buzzer Code",[["How many sides does a number cube have?",6],["A bag has 3 red and 5 blue marbles. How many marbles are in the bag?",8],["A spinner has 4 equal parts. The probability of landing on one part is 1/?",4]],"Total marbles = red + blue."],
["word","Prize Wheel","OUTCOME","Each possible result of an experiment is an ___.","It has 7 letters."],
["tf","Spotlight",[["The probability of rolling a 7 on a 1–6 number cube is 0.",true],["The probability of heads on a fair coin is 1/2.",true],["A probability can be 1.5.",false],["Likely events have a probability near 0.",false]],"Probabilities go from 0 (impossible) to 1 (certain)."],
["seq","Likelihood Line","Tap from LEAST likely to MOST likely.",["Rolling a 7 on a number cube","Rolling a 6","Rolling an even number","Rolling a number less than 6","Rolling a number from 1 to 6"],"Impossible comes first and certain comes last."],
["mc","Exit Door",[["A bag has 2 green and 6 yellow cubes. What is P(green)?","1/4","1/3","2/6","3/4"],["What is P(rolling a 3 on a number cube)?","1/6","1/3","3/6","1/2"],["You flip a coin 100 times. About how many heads should you expect?","50","25","100","10"],["Which event is certain?","Rolling a number less than 7 on a number cube","Rolling a 6","Picking red from a bag of all blue","Flipping heads"]],"Probability = favorable outcomes ÷ total outcomes."]]}
);
