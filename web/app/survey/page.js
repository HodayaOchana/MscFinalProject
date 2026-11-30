import Logo from "@/components/Logo";
import SurveyForm from "./SurveyForm";
import "./survey.css";

export const metadata = { title: "סקר משתמשים - BookBridge" };

// Public (not in proxy.js): participants answer without signing in.
// Answers go to the team's Google Sheet through /api/survey.
export default function SurveyPage() {
  return (
    <div className="survey" dir="rtl" lang="he">
      {/* Hebrew faces: the site's EB Garamond and DM Sans have no Hebrew letters. Only this page needs them. */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;700&family=Assistant:wght@400;600;700&display=swap"
        precedence="default"
      />
      <SurveyForm logo={<Logo />} />
    </div>
  );
}
