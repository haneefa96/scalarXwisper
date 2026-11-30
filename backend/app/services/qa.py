import re

from app.config import Settings
from app.schemas import SUPPORTED_LANGUAGES, AskContextItem, AskResponse
from app.services.llm_client import LLMRateLimitError, chat_completion

_TOPIC_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("otp", re.compile(r"\b(?:otp|pin|cvv|password|passcode)\b|ओटीपी|पिन|ಒಟಿಪಿ", re.IGNORECASE)),
    ("police", re.compile(r"\b(?:police|cbi|cyber|arrest|court|warrant|customs)\b|पुलिस|गिरफ्तार|ಪೊಲೀಸ್", re.IGNORECASE)),
    ("remote", re.compile(r"\b(?:app|anydesk|teamviewer|screen|remote|apk|download|install)\b|ऐप|ಆಪ್", re.IGNORECASE)),
    ("money", re.compile(r"\b(?:money|upi|pay|transfer|fee|rupees|bank|account)\b|पैसे|यूपीआई|ಹಣ", re.IGNORECASE)),
    ("fraud", re.compile(r"\b(?:1930|lost|stolen|scammed|report|complaint|fraud|cheated)\b|ठगी|शिकायत|ಮೋಸ", re.IGNORECASE)),
)

_ANSWERS: dict[str, dict[str, str]] = {
    "otp": {
        "en-IN": "An OTP or PIN acts like your bank key. No genuine bank, police officer, or government office needs your OTP to verify or protect your account. Do not share it, hang up, and call your bank's official helpline yourself.",
        "hi-IN": "OTP या PIN आपके बैंक खाते की चाबी है। कोई भी असली बैंक, पुलिस या सरकारी अधिकारी खाता जांचने के लिए OTP नहीं मांगता। इसे साझा न करें, कॉल काटें और बैंक के आधिकारिक नंबर पर खुद कॉल करें।",
        "kn-IN": "OTP ಅಥವಾ PIN ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಯ ಕೀಲಿಯಂತಿದೆ. ಯಾವುದೇ ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಅಥವಾ ಪೊಲೀಸ್ ಅಧಿಕಾರಿ ಖಾತೆ ಪರಿಶೀಲಿಸಲು OTP ಕೇಳುವುದಿಲ್ಲ. ಅದನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ, ಕರೆ ಕಟ್ ಮಾಡಿ ಬ್ಯಾಂಕಿನ ಅಧಿಕೃತ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ.",
    },
    "police": {
        "en-IN": "Genuine police or investigators do not conduct arrests or demand verification payments over a phone or video call. Hang up calmly, do not transfer money or stay on the line under pressure, and verify at your nearest police station.",
        "hi-IN": "असली पुलिस फोन या वीडियो कॉल पर गिरफ्तारी या पैसे की मांग नहीं करती। शांत रहें, दबाव में आकर पैसा या जानकारी न दें, कॉल काटें और नजदीकी पुलिस थाने या आधिकारिक नंबर से पुष्टि करें।",
        "kn-IN": "ನಿಜವಾದ ಪೊಲೀಸರು ಫೋನ್ ಅಥವಾ ವಿಡಿಯೋ ಕರೆಯಲ್ಲಿ ಬಂಧನ ಅಥವಾ ಹಣ ಪಾವತಿ ಕೇಳುವುದಿಲ್ಲ. ಶಾಂತವಾಗಿ ಕರೆ ಕಟ್ ಮಾಡಿ, ಹಣ ಅಥವಾ ಮಾಹಿತಿ ನೀಡದೆ ಹತ್ತಿರದ ಪೊಲೀಸ್ ಠಾಣೆಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
    },
    "remote": {
        "en-IN": "Do not install screen-sharing or remote-access apps like AnyDesk or TeamViewer on a caller's instruction. They let the caller see your OTPs and control your banking apps. Disconnect immediately.",
        "hi-IN": "किसी अनजान कॉलर के कहने पर AnyDesk या TeamViewer जैसे स्क्रीन-शेयरिंग ऐप इंस्टॉल न करें। इससे वे आपका फोन और बैंक ऐप देख व चला सकते हैं। तुरंत कॉल काटें।",
        "kn-IN": "ಕರೆ ಮಾಡಿದವರ ಮಾತಿನಂತೆ AnyDesk ಅಥವಾ TeamViewer ನಂತಹ ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆಪ್‌ಗಳನ್ನು ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ. ಇದರಿಂದ ಅವರು ನಿಮ್ಮ ಫೋನ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಆಪ್‌ಗಳನ್ನು ನಿಯಂತ್ರಿಸಬಹುದು. ತಕ್ಷಣ ಕರೆ ಕಟ್ ಮಾಡಿ.",
    },
    "money": {
        "en-IN": "Never send money, pay a verification fee, or approve a UPI collect request to prove your innocence or unlock an account. Stop the call and contact your bank directly using the number on your card or passbook.",
        "hi-IN": "खाता बचाने या जांच के नाम पर कभी भी पैसे न भेजें और न ही UPI रिक्वेस्ट मंजूर करें। कॉल बंद करें और पासबुक या कार्ड पर लिखे आधिकारिक नंबर से बैंक से बात करें।",
        "kn-IN": "ಖಾತೆ ಪರಿಶೀಲನೆ ಅಥವಾ ಸಮಸ್ಯೆ ಬಗೆಹರಿಸುವ ಹೆಸರಿನಲ್ಲಿ ಹಣ ಕಳುಹಿಸಬೇಡಿ ಅಥವಾ UPI ವಿನಂತಿ ಒಪ್ಪಿಕೊಳ್ಳಬೇಡಿ. ಕರೆ ನಿಲ್ಲಿಸಿ ನಿಮ್ಮ ಪಾಸ್‌ಬುಕ್ ಅಥವಾ ಕಾರ್ಡ್‌ನಲ್ಲಿರುವ ಬ್ಯಾಂಕ್ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ.",
    },
    "fraud": {
        "en-IN": "If you have already lost money or shared banking details, call the national cyber fraud helpline 1930 immediately, contact your bank to freeze your account or card, and report on cybercrime.gov.in. Kavach cannot file a report for you.",
        "hi-IN": "यदि पैसे कट गए हैं या बैंक जानकारी साझा हो गई है, तो तुरंत राष्ट्रीय साइबर हेल्पलाइन 1930 पर कॉल करें, बैंक से खाता या कार्ड ब्लॉक कराएं और cybercrime.gov.in पर शिकायत दर्ज करें। कवच आपकी ओर से रिपोर्ट दर्ज नहीं करता।",
        "kn-IN": "ನೀವು ಈಗಾಗಲೇ ಹಣ ಕಳೆದುಕೊಂಡಿದ್ದರೆ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರ ಹಂಚಿಕೊಂಡಿದ್ದರೆ ತಕ್ಷಣ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಸಹಾಯವಾಣಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ, ಬ್ಯಾಂಕ್ ಮೂಲಕ ಖಾತೆ ಬ್ಲಾಕ್ ಮಾಡಿ ಮತ್ತು cybercrime.gov.in ನಲ್ಲಿ ದೂರು ನೀಡಿ. ಕವಚ್ ಸ್ವತಃ ದೂರು ದಾಖಲಿಸುವುದಿಲ್ಲ.",
    },
    "general": {
        "en-IN": "If a caller creates urgency, threatens action, asks for secrecy, or requests OTPs, money, or app installs, treat it as risky. Disconnect and verify independently using an official number.",
        "hi-IN": "यदि कोई कॉलर जल्दबाजी करे, धमकी दे, बात छिपाने को कहे, या OTP, पैसे या ऐप इंस्टॉल करने को कहे, तो सावधान रहें। कॉल काटकर आधिकारिक नंबर से जांच करें।",
        "kn-IN": "ಕರೆ ಮಾಡಿದವರು ಆತುರಪಡಿಸಿದರೆ, ಬೆದರಿಕೆ ಹಾಕಿದರೆ, ರಹಸ್ಯವಾಗಿಡಲು ಹೇಳಿದರೆ ಅಥವಾ OTP, ಹಣ ಅಥವಾ ಆಪ್ ಕೇಳಿದರೆ ಎಚ್ಚರದಿಂದಿರಿ. ಕರೆ ಕಟ್ ಮಾಡಿ ಅಧಿಕೃತ ಸಂಖ್ಯೆಯಿಂದ ಪರಿಶೀಲಿಸಿ.",
    },
}


def _detect_topic(question: str, context: list[AskContextItem]) -> str:
    for topic, pattern in _TOPIC_PATTERNS:
        if pattern.search(question):
            return topic
    context_types = {item.type for item in context}
    if "otp_request" in context_types:
        return "otp"
    if "remote_access" in context_types:
        return "remote"
    if "money_transfer" in context_types:
        return "money"
    if "impersonation" in context_types or "threat" in context_types:
        return "police"
    return "general"


async def answer_question(
    question: str,
    language: str,
    context: list[AskContextItem],
    settings: Settings,
) -> AskResponse:
    lang = language if language in SUPPORTED_LANGUAGES else "en-IN"
    if settings.analysis_provider.strip().lower() == "llm" and settings.analysis_configured:
        context_summary = "; ".join(f"{item.type}: {item.evidence}" for item in context[:5]) or "none"
        try:
            reply = await chat_completion(
                settings,
                [
                    {
                        "role": "system",
                        "content": (
                            f"You are Kavach, a calm voice assistant helping users stay safe from phone scams. "
                            f"Reply concisely in {lang} using plain everyday words. "
                            "Never ask for OTP, PIN, CVV, password, or bank details. "
                            "Recommend stopping the call and verifying via official channels. "
                            "If financial cyber fraud is reported, mention helpline 1930 and cybercrime.gov.in without claiming Kavach files reports."
                        ),
                    },
                    {
                        "role": "user",
                        "content": f"Detected signals: {context_summary}\nUser question: {question}",
                    },
                ],
                temperature=0.2,
                json_mode=False,
            )
            if reply:
                return AskResponse(answer=reply, spoken_text=reply, language=lang, audio_url=None)
        except LLMRateLimitError:
            pass

    topic = _detect_topic(question, context)
    text = _ANSWERS[topic][lang]
    return AskResponse(answer=text, spoken_text=text, language=lang, audio_url=None)
