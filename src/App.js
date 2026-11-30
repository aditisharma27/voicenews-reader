import React, { useState, useEffect, useRef, useCallback } from "react";
import { Button, Typography } from "@mui/material";
import { NewsCards } from "./components";
import { styled } from "@mui/material/styles";
import "../src/components/NewsCards/Styling.css";
import Footer from "./Footer";
import speak from "./utils/speak";
import useVoiceRecognition from "./hooks/useVoiceRecognition";
// import VoiceTest from "./components/VoiceTest";
import axios from "axios";


const LogoContainer = styled("div")(({ theme }) => ({
  padding: "30px 5%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  width: "100%",
  gap: "20px",
  [theme.breakpoints.down("sm")]: {
    padding: "20px 5%",
    textAlign: "center",
  },
}));


const InfoContainer = styled("div")(({ theme }) => ({
  display: "flex",
  padding: "40px 5%",
  alignItems: "center",
  justifyContent: "center",
  gap: "24px",
  flexWrap: "wrap",
  width: "100%",
  [theme.breakpoints.down("sm")]: {
    flexDirection: "column",
    padding: "24px 6%",
  },
}));


const Card = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "flex-start",
  gap: "12px",
  width: "280px",
  minHeight: "170px",
  padding: "28px",
  borderRadius: "24px",
  color: "#25213B",
  border: "1px solid rgba(255,255,255,0.5)",
  boxShadow: "0 12px 30px rgba(0,0,0,0.18)",
  transition: "transform 0.3s ease",
  cursor: "default",

  "&:hover": {
    transform: "translateY(-8px)",
  },

  "&:nth-of-type(1)": {
    background: "linear-gradient(135deg, #FFD6A5, #FF9AA2)",
  },

  "&:nth-of-type(2)": {
    background: "linear-gradient(135deg, #BDE0FE, #A2D2FF)",
  },

  "&:nth-of-type(3)": {
    background: "linear-gradient(135deg, #CAFFBF, #9BF6FF)",
  },

  [theme.breakpoints.down("sm")]: {
    width: "100%",
    minHeight: "140px",
  },
}));



const LogoImg = styled("img")(({ theme }) => ({
  width: "min(420px, 85vw)",
  height: "auto",
  objectFit: "contain",
  border: "none",
  padding: 0,
  margin: "20px auto 10px",
  borderRadius: "24px",
  [theme.breakpoints.down("sm")]: {
    width: "90%",
  },
}));


const App = () => {
  const [activeArticle, setActiveArticle] = useState(0);
  const [newsArticles, setNewsArticles] = useState([]);
  const [showNews, setShowNews] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isReadingAllRef = useRef(false);
  const handleVoiceCommand = useCallback(
    (command) => {
      const text = command.toLowerCase().trim();

      console.log("Voice command:", text);

      // Stop speaking
      if (text.includes("stop reading") || text.includes("stop speaking")) {
        isReadingAllRef.current = false;
        window.speechSynthesis.cancel();
        speak("Stopped reading the news");
        return;
      }

      // Return to home screen
      if (
        text.includes("go back") ||
        text.includes("go home") ||
        text.includes("home screen")
      ) {
        isReadingAllRef.current = false;
        window.speechSynthesis.cancel();

        setShowNews(false);
        setActiveArticle(0);

        speak("Going back to home.");
        return;
      }

      // Read all headlines one by one
      if (
        text.includes("read all headlines") ||
        text.includes("read all news")
      ) {
        if (newsArticles.length === 0) {
          speak("No news articles are available.");
          return;
        }

        window.speechSynthesis.cancel();
        isReadingAllRef.current = true;

        let index = 0;

        const readNextHeadline = () => {
          if (!isReadingAllRef.current) {
            return;
          }

          if (index >= newsArticles.length) {
            isReadingAllRef.current = false;
            speak("You have reached the end of the headlines.");
            return;
          }

          setActiveArticle(index);

          const utterance = new SpeechSynthesisUtterance(
            `Headline ${index + 1}. ${newsArticles[index].title}`,
          );

          utterance.lang = "en-US";
          utterance.rate = 1;

          utterance.onend = () => {
            index++;
            readNextHeadline();
          };

          utterance.onerror = () => {
            isReadingAllRef.current = false;
          };

          window.speechSynthesis.speak(utterance);
        };

        const introduction = new SpeechSynthesisUtterance(
          `Reading all ${newsArticles.length} headlines.`,
        );

        introduction.lang = "en-US";

        introduction.onend = () => {
          readNextHeadline();
        };

        window.speechSynthesis.speak(introduction);

        return;
      }
      if (
        text.includes("repeat headline") ||
        text.includes("repeat the headline")
      ) {
        if (newsArticles.length === 0) {
          speak("No news articles are available.");
          return;
        }

        const article = newsArticles[activeArticle];

        if (article) {
          speak(`Headline ${activeArticle + 1}. ${article.title}`);
        }

        return;
      }

      // Read the first headline
      if (
        text.includes("read the first headline") ||
        text.includes("read first headline")
      ) {
        if (newsArticles.length > 0) {
          speak(newsArticles[0].title);
          setActiveArticle(0);
        } else {
          speak("No news articles are available yet.");
        }
        return;
      }

      // Read the next headline

      if (
        text.includes("read the next headline") ||
        text.includes("next headline")
      ) {
        if (newsArticles.length === 0) {
          speak("No news articles are available yet.");
          return;
        }

        const nextArticle = (activeArticle + 1) % newsArticles.length;
        const article = newsArticles[nextArticle];

        if (article && article.title) {
          setActiveArticle(nextArticle);
          speak(`Headline ${nextArticle + 1}. ${article.title}`);
        } else {
          speak("The next headline is not available.");
        }

        return;
      }

      // Read the previous headline
      if (
        text.includes("previous headline") ||
        text.includes("read previous headline")
      ) {
        if (newsArticles.length > 0) {
          const previousArticle =
            (activeArticle - 1 + newsArticles.length) % newsArticles.length;

          setActiveArticle(previousArticle);
          speak(newsArticles[previousArticle].title);
        } else {
          speak("No news articles are available yet.");
        }
        return;
      }

      // Open an article by number
      if (text.includes("open article") || text.includes("open news")) {
        const numberMatch = text.match(/\d+/);

        if (!numberMatch) {
          speak("Please say the article number.");
          return;
        }

        const articleNumber = parseInt(numberMatch[0], 10);
        const articleIndex = articleNumber - 1;

        if (articleIndex < 0 || articleIndex >= newsArticles.length) {
          speak("That article number is not available.");
          return;
        }

        const article = newsArticles[articleIndex];

        setActiveArticle(articleIndex);

        speak(`Opening article ${articleNumber}. ${article.title}`);

        window.open(article.url, "_blank");

        return;
      }

      // Read the full article description
      if (
        text.includes("read full article") ||
        text.includes("read the full article") ||
        text.includes("read article")
      ) {
        if (newsArticles.length === 0) {
          speak("No news articles are available.");
          return;
        }

        const article = newsArticles[activeArticle];

        if (article) {
          const articleText =
            article.description ||
            article.content ||
            "Sorry, the article text is not available.";

          speak(articleText);
        }

        return;
      }

      // Explain what the current article is about
      if (
        text.includes("what is this article about") ||
        text.includes("summarize this article") ||
        text.includes("give me a summary")
      ) {
        if (newsArticles.length === 0) {
          speak("No news articles are available.");
          return;
        }

        const article = newsArticles[activeArticle];

        if (article) {
          const summary =
            article.description ||
            article.content ||
            "Sorry, a summary is not available for this article.";

          speak(`Here is a summary. ${summary}`);
        }

        return;
      }

      // Quick read of the current headline
      if (
        text.includes("quick headline") ||
        text.includes("just the headline") ||
        text.includes("headline only")
      ) {
        if (newsArticles.length === 0) {
          speak("No news articles are available.");
          return;
        }

        const article = newsArticles[activeArticle];

        if (article && article.title) {
          speak(article.title);
        }

        return;
      }

      // Latest news or category news
      if (
        text.includes("latest news") ||
        text.includes("technology news") ||
        text.includes("business news") ||
        text.includes("sports news") ||
        text.includes("health news") ||
        text.includes("entertainment news")
      ) {
        let category = "general";

        if (text.includes("technology")) {
          category = "technology";
        } else if (text.includes("business")) {
          category = "business";
        } else if (text.includes("sports")) {
          category = "sports";
        } else if (text.includes("health")) {
          category = "health";
        } else if (text.includes("entertainment")) {
          category = "entertainment";
        }

        const fetchCategoryNews = async () => {
          setIsLoading(true);
          try {
            speak(`Fetching ${category} news`);

            const response = await axios.get(
              `http://localhost:5000/api/news?category=${category}`,
            );

            const articles = response.data;

            setNewsArticles(articles);
            setActiveArticle(0);
            setShowNews(true);
            console.log(`${category} news loaded:`, articles);

            if (articles.length > 0) {
              speak(`Here are the latest ${category} news headlines.`);
            } else {
              speak(`Sorry, no ${category} news articles found.`);
            }
          } catch (error) {
            console.error("Failed to fetch category news:", error);
            speak("Sorry, I could not fetch the news.");
          } finally {
            setIsLoading(false);
          }
        };

        fetchCategoryNews();
        return;
      }

      speak("Sorry, I didn't understand that command.");
    },
    [newsArticles, activeArticle],
  );

  useEffect(() => {
    speak("Welcome to your Voice News Reader");
  }, []);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/news");

        setNewsArticles(response.data);

        console.log("News articles loaded:", response.data);
      } catch (error) {
        console.error("Failed to fetch news:", error);
      }
    };

    fetchNews();
  }, []);

  const { isListening, transcript, startListening, stopListening } =
    useVoiceRecognition(handleVoiceCommand);
  return (
    <div
      style={{
        minHeight: "100vh",
       background: "linear-gradient(135deg, #211A3D, #483675, #7861B5)",
        color: "white",
        overflow: "hidden",
        paddingBottom: "120px",
      }}
    >
      <Button
        variant="contained"
        aria-label={isListening ? "Stop listening" : "Start listening"}
        onClick={isListening ? stopListening : startListening}
        sx={{
          position: "fixed",
          right: 30,
          bottom: 30,
          zIndex: 2147483646,
          width: 70,
          height: 70,
          minWidth: 70,
          borderRadius: "50%",
          fontSize: 30,
          backgroundColor: isListening ? "#E05275" : "#8B72D9",
          animation: isListening ? "pulse 1.2s infinite" : "none",

          "@keyframes pulse": {
            "0%": {
              boxShadow: "0 0 0 0 rgba(229, 57, 53, 0.6)",
            },
            "70%": {
              boxShadow: "0 0 0 18px rgba(229, 57, 53, 0)",
            },
            "100%": {
              boxShadow: "0 0 0 0 rgba(229, 57, 53, 0)",
            },
          },
          boxShadow: "0 8px 25px rgba(0,0,0,0.25)",
          transition: "all 0.3s ease",
          "&:hover": {
            backgroundColor: isListening ? "#c62828" : "#0e4d5b",
            transform: "scale(1.08)",
          },
        }}
      >
        {isListening ? "⏹" : "🎙️"}
      </Button>

      <LogoContainer>
      <LogoImg
  src="/voicenews-reader/news-reader-hero.png"
  alt="AI News Reader illustration"
/>
        {!showNews && (
          <InfoContainer>
            <Card>
              <Typography variant="h5" component="h2">
                🎙️ Try saying
              </Typography>
              <Typography>"Give me the latest news"</Typography>
            </Card>

            <Card>
              <Typography variant="h5" component="h2">
                💻 Try saying
              </Typography>
              <Typography>"Technology news"</Typography>
            </Card>

            <Card>
              <Typography variant="h5" component="h2">
                📰 Try saying
              </Typography>
              <Typography>"Read all headlines"</Typography>
            </Card>
          </InfoContainer>
        )}

       
      </LogoContainer>
      {isLoading && (
        <Typography variant="h6" align="center">
          Loading news...
        </Typography>
      )}
      {showNews && newsArticles.length > 0 && (
        <NewsCards articles={newsArticles} activeArticle={activeArticle} />
      )}
       <Footer /> 
    </div>
  );
};

export default App;
