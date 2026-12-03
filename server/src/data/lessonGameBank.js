const SUBJECTS = ['Algebra', 'Measurement', 'Problem Solving', 'Statistics'];
const QUESTION_COUNT = 6;

function choices(answer, index) {
  const values = [answer];
  for (const candidate of [answer + 1, answer - 1, answer + 3, answer + 2, answer + 4, answer - 2]) {
    if (candidate >= 0 && !values.includes(candidate)) values.push(candidate);
    if (values.length === 4) break;
  }
  const offset = index % values.length;
  return values.slice(offset).concat(values.slice(0, offset)).map(String);
}

function buildLessonGuide(subject, title, grade) {
  if (subject === 'Algebra') {
    return {
      summary: 'Look for the number rule or the unknown value, then check your answer.',
      steps: ['Notice what is known and what is missing.', 'Use the same operation or rule on each part.', 'Check your answer in the original problem.'],
      example: title.toLowerCase().includes('pattern')
        ? `${grade}, ${grade + 2}, ${grade + 4}, __. The pattern adds 2, so the next number is ${grade + 6}.`
        : 'If x + 3 = 8, take 3 away from 8. So x = 5.',
    };
  }
  if (subject === 'Measurement') {
    return {
      summary: 'Choose the right measurement and unit, then calculate carefully.',
      steps: ['Find the measurements and the unit.', 'Choose the matching rule or conversion.', 'Write the answer with its unit and check it makes sense.'],
      example: title.toLowerCase().includes('area')
        ? 'A 4 cm by 3 cm rectangle covers 4 × 3 = 12 square centimetres.'
        : 'Two lengths of 5 cm and 3 cm make 5 + 3 = 8 cm.',
    };
  }
  if (subject === 'Problem Solving') {
    return {
      summary: 'Turn the story into small steps and keep track of what changes.',
      steps: ['Pick out the important numbers.', 'Decide what happens first and which operation to use.', 'Work it out and check the story answers the question.'],
      example: 'There are 8 apples. Add 3, then eat 2: 8 + 3 − 2 = 9 apples.',
    };
  }
  return {
    summary: 'Read the categories and values, then compare or combine the data.',
    steps: ['Read each label and its value.', 'Find the values the question asks about.', 'Add or compare them, then check your result.'],
    example: 'A table shows 6 red votes and 4 blue votes. Red has 2 more votes.',
  };
}

function generateQuestion({ grade, subject, title, lessonId }, index) {
  const n = index + 1;
  const lowerTitle = title.toLowerCase();
  let prompt;
  let answer;
  let explanation;
  let unit = '';
  let visual = '';

  if (subject === 'Algebra') {
    if (lowerTitle.includes('pattern') || lowerTitle.includes('sequence')) {
      const start = grade + n;
      const step = n + 1;
      const third = start + step * 2;
      answer = third + step;
      prompt = `What number comes next? ${start}, ${start + step}, ${third}, __`;
      explanation = `The pattern adds ${step} each time. ${third} + ${step} = ${answer}.`;
      visual = `${start}  →  ${start + step}  →  ${third}  →  ?`;
    } else if (lowerTitle.includes('missing')) {
      const answerValue = grade + n;
      const addend = n + 2;
      answer = answerValue;
      prompt = `Find the missing number: __ + ${addend} = ${answerValue + addend}`;
      explanation = `Subtract ${addend} from ${answerValue + addend}. The missing number is ${answerValue}.`;
      visual = `?  +  ${addend}  =  ${answerValue + addend}`;
    } else if (lowerTitle.includes('expression') && !lowerTitle.includes('equation')) {
      const value = n + 1;
      const multiplier = 2;
      answer = multiplier * value + grade;
      prompt = `If x = ${value}, what is the value of ${multiplier} × x + ${grade}?`;
      explanation = `Replace x with ${value}: ${multiplier} × ${value} + ${grade} = ${answer}.`;
      visual = `${multiplier} × ${value} + ${grade} = ?`;
    } else if (grade >= 4 || lowerTitle.includes('variable') || lowerTitle.includes('equation')) {
      const value = grade + n;
      const multiplier = n + 1;
      answer = value;
      prompt = `Solve for x: ${multiplier} × x = ${multiplier * value}`;
      explanation = `Divide both sides by ${multiplier}. x = ${multiplier * value} ÷ ${multiplier} = ${value}.`;
      visual = `${multiplier} × x  =  ${multiplier * value}`;
    } else {
      const addend = n + 1;
      answer = grade + n;
      prompt = `What number makes this true? __ + ${addend} = ${answer + addend}`;
      explanation = `Take away ${addend} from ${answer + addend}. The missing number is ${answer}.`;
      visual = `?  +  ${addend}  =  ${answer + addend}`;
    }
  } else if (subject === 'Measurement') {
    if (lowerTitle.includes('area')) {
      const length = grade + n;
      const width = n + 1;
      answer = length * width;
      unit = 'cm²';
      prompt = `A rectangle is ${length} cm long and ${width} cm wide. What is its area?`;
      explanation = `Area = length × width = ${length} × ${width} = ${answer} cm².`;
      visual = `${length} cm × ${width} cm`;
    } else if (lowerTitle.includes('perimeter')) {
      const length = grade + n;
      const width = n + 1;
      answer = 2 * (length + width);
      unit = 'cm';
      prompt = `A rectangle is ${length} cm long and ${width} cm wide. What is its perimeter?`;
      explanation = `Add all four sides: 2 × (${length} + ${width}) = ${answer} cm.`;
      visual = `${length} cm + ${width} cm + ${length} cm + ${width} cm`;
    } else if (lowerTitle.includes('volume')) {
      const length = n + 1;
      const width = 2;
      const height = grade;
      answer = length * width * height;
      unit = 'cm³';
      prompt = `A box is ${length} cm by ${width} cm by ${height} cm. What is its volume?`;
      explanation = `Volume = length × width × height = ${length} × ${width} × ${height} = ${answer} cm³.`;
      visual = `${length} × ${width} × ${height} unit cubes`;
    } else if (lowerTitle.includes('money')) {
      const cost = 10 + grade * 3 + n;
      answer = 100 - cost;
      unit = 'cents';
      prompt = `A toy costs ${cost} cents. You pay 100 cents. How much change do you get?`;
      explanation = `Change = 100 − ${cost} = ${answer} cents.`;
      visual = `100¢  −  ${cost}¢  =  ?`;
    } else if (lowerTitle.includes('time and distance') || lowerTitle.includes('distance')) {
      const speed = n + 2;
      const hours = 2;
      answer = speed * hours;
      unit = 'km';
      prompt = `A bike travels ${speed} km each hour for ${hours} hours. How far does it travel?`;
      explanation = `Distance = speed × time = ${speed} × ${hours} = ${answer} km.`;
      visual = `${speed} km/h × ${hours} h`;
    } else if (lowerTitle.includes('time')) {
      const hours = n;
      answer = hours * 60;
      unit = 'minutes';
      prompt = `How many minutes are in ${hours} ${hours === 1 ? 'hour' : 'hours'}?`;
      explanation = `There are 60 minutes in an hour, so ${hours} × 60 = ${answer} minutes.`;
      visual = `${hours} ${hours === 1 ? 'hour' : 'hours'} × 60`;
    } else if (lowerTitle.includes('unit conversion') || lowerTitle.includes('convert')) {
      const metres = n + 1;
      answer = metres * 100;
      unit = 'cm';
      prompt = `How many centimetres are in ${metres} metres?`;
      explanation = `1 metre is 100 centimetres, so ${metres} × 100 = ${answer} cm.`;
      visual = `${metres} m  =  ? cm`;
    } else if (lowerTitle.includes('mass')) {
      const first = grade + n;
      const second = n + 2;
      answer = first + second;
      unit = 'g';
      prompt = `A parcel has a mass of ${first} g and another has a mass of ${second} g. What is their total mass?`;
      explanation = `Add the masses: ${first} + ${second} = ${answer} g.`;
      visual = `${first} g  +  ${second} g`;
    } else if (lowerTitle.includes('capacity')) {
      const litres = n;
      answer = litres * 1000;
      unit = 'mL';
      prompt = `How many millilitres are in ${litres} ${litres === 1 ? 'litre' : 'litres'}?`;
      explanation = `1 litre is 1,000 millilitres, so ${litres} × 1,000 = ${answer} mL.`;
      visual = `${litres} L  =  ? mL`;
    } else {
      const first = grade + n;
      const second = n + 2;
      answer = first + second;
      unit = 'cm';
      prompt = `A ribbon is ${first} cm long and another is ${second} cm long. What is their total length?`;
      explanation = `Add the lengths: ${first} + ${second} = ${answer} cm.`;
      visual = `${first} cm  +  ${second} cm`;
    }
  } else if (subject === 'Problem Solving') {
    if (lowerTitle.includes('fraction')) {
      const denominator = lowerTitle.includes('quarter') ? 4 : 2;
      const amount = (grade + n) * denominator;
      answer = amount / denominator;
      prompt = `A basket has ${amount} oranges. What is ${denominator === 2 ? 'one half' : 'one quarter'} of them?`;
      explanation = `Divide ${amount} by ${denominator}: ${amount} ÷ ${denominator} = ${answer}.`;
      visual = `🍊 ${amount} oranges  →  ${denominator === 2 ? '½' : '¼'} = ?`;
    } else if (lowerTitle.includes('logical') || lowerTitle.includes('reason')) {
      const start = grade + n;
      const step = n + 2;
      answer = start + step * 3;
      prompt = `A number trail goes ${start}, ${start + step}, ${start + 2 * step}, __. What is next?`;
      explanation = `The trail adds ${step} each time. ${start + 2 * step} + ${step} = ${answer}.`;
      visual = `🔎 ${start} → ${start + step} → ${start + 2 * step} → ?`;
    } else {
      const start = grade * 3 + n;
      const gained = n + 3;
      const used = n;
      answer = start + gained - used;
      prompt = `A class has ${start} stickers. It gets ${gained} more and uses ${used}. How many stickers are left?`;
      explanation = `First add ${start} + ${gained} = ${start + gained}, then subtract ${used}. ${start + gained} − ${used} = ${answer}.`;
      visual = `⭐ ${start}  +  ${gained}  −  ${used}  =  ?`;
    }
  } else if (lowerTitle.includes('sorting')) {
    const red = grade + n;
    const blue = n + 2;
    answer = red + blue;
    prompt = `You sort ${red} red blocks and ${blue} blue blocks. How many blocks are there altogether?`;
    explanation = `Count both groups: ${red} + ${blue} = ${answer} blocks.`;
    visual = `🟥 ${red}  +  🟦 ${blue}`;
  } else if (lowerTitle.includes('pictograph')) {
    const redSymbols = grade + n;
    const blueSymbols = n + 1;
    answer = redSymbols * 2;
    prompt = `In this pictograph, each star means 2 votes. Red has ${redSymbols} stars. How many red votes is that?`;
    explanation = `Each star means 2 votes, so ${redSymbols} × 2 = ${answer} red votes.`;
    unit = 'votes';
    visual = `🟥 ${'⭐'.repeat(redSymbols)}\n🟦 ${'⭐'.repeat(blueSymbols)}\nEach ⭐ = 2 votes`;
  } else if (lowerTitle.includes('table')) {
    const red = grade + n + 3;
    const blue = n + 1;
    answer = red - blue;
    prompt = `A class table records Red: ${red} votes and Blue: ${blue} votes. How many more red votes are there?`;
    explanation = `Compare the table values: ${red} − ${blue} = ${answer} more red votes.`;
    unit = 'votes';
    visual = `Colour  |  Votes\nRed      |  ${red}\nBlue     |  ${blue}`;
  } else if (lowerTitle.includes('collect') || lowerTitle.includes('total')) {
    const values = [grade + n, n + 2, n + 1];
    answer = values.reduce((total, value) => total + value, 0);
    prompt = `A class collects ${values[0]} leaves, ${values[1]} stones, and ${values[2]} shells. How many objects is that in all?`;
    explanation = `Add the categories: ${values.join(' + ')} = ${answer} objects.`;
    visual = `🍃 ${values[0]}   🪨 ${values[1]}   🐚 ${values[2]}`;
  } else {
    const red = grade + n + 3;
    const blue = n + 1;
    answer = red - blue;
    prompt = `A chart shows ${red} votes for red and ${blue} votes for blue. How many more votes did red get?`;
    explanation = `Compare the values by subtracting: ${red} − ${blue} = ${answer}.`;
    visual = `🟥 ${'▰'.repeat(Math.min(red, 12))} ${red}\n🟦 ${'▰'.repeat(Math.min(blue, 12))} ${blue}`;
  }

  return {
    id: `q${n}`,
    lessonId,
    subject,
    prompt,
    answer: String(answer),
    explanation,
    unit,
    options: choices(answer, index),
    difficulty: n <= 2 ? 'easy' : n <= 4 ? 'medium' : 'hard',
    visual,
  };
}

function createLessonGame(lesson, grade) {
  if (!Number.isInteger(grade) || grade < 1 || grade > 6) throw new Error('Unsupported grade');
  if (!lesson || !SUBJECTS.includes(lesson.subject) || typeof lesson.title !== 'string' || typeof lesson.id !== 'string') {
    throw new Error('Unsupported lesson');
  }
  return {
    title: lesson.title,
    subject: lesson.subject,
    grade,
    ...buildLessonGuide(lesson.subject, lesson.title, grade),
    questions: Array.from({ length: QUESTION_COUNT }, (_, index) =>
      generateQuestion({ grade, subject: lesson.subject, title: lesson.title, lessonId: lesson.id }, index)
    ),
  };
}

function publicQuestion({ answer, explanation, ...question }) {
  return question;
}

module.exports = { SUBJECTS, QUESTION_COUNT, createLessonGame, publicQuestion };
