# BriefSmith

I write down a rough idea and it drafts a project brief I can build from: audience, problem, features, MVP scope, risks and next steps.

It works with keyword matching, in English and Spanish. It picks one of five lenses (learning, productivity, wellbeing, career, creative) by counting which words from the idea match each list, then fills the sections from templates. There is no model behind it, and the README says so on purpose.

The title is yours: write a project name and it uses that. If you leave it empty, it builds a draft title from the 2–3 most relevant words in the text.

Instead of a made-up score, it shows completeness: how many of the 6 sections (problem, audience, features, AI angle, risks, MVP scope) have content taken from your text, and which ones are still empty. Add detail to the idea and the count goes up.

## Run The Web App

```bash
npm start
```

Open:

```text
http://localhost:5180
```

## Run The CLI

```bash
node bin/briefsmith.js --demo
```

From a file:

```bash
node bin/briefsmith.js --file examples/idea.txt
```

From stdin:

```bash
echo "AI app idea..." | node bin/briefsmith.js
```

## Tests

```bash
npm test
```

## Project Structure

```text
briefsmith/
  index.html
  bin/briefsmith.js
  src/brief-engine.js
  src/app.js
  src/styles.css
  examples/idea.txt
```

## License

See [LICENSE](LICENSE).

## Author

Alfredo Ramos Olivan
