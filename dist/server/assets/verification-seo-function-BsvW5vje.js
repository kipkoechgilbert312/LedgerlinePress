import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8tlcgO6.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("1d76a734e74e68a7af3a0a48e94cd424b787770ef6999f530e366098caf86d05"));
createServerFn({ method: "GET" }).handler(createSsrRpc("b69c222bfb3e5e429af2515cc42f19688e167884ac514210e1a1958798e8a3bc"));
var requestEmailVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("ccc9321ad1c684287c0a96d93c05c045b46359f41057f0c43e87db2748a4d736"));
var confirmEmailVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("ebed2409c2f343b931e8f5f86f918c5a4d19b9f51f0f37f9b40ca79161f4a886"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("1da84659f09501d98fa4e89812afbe0848046f9c78bfea3afdffc6355e5ab60c"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("7373566b951f4ce4c3d179a143a8fb2f01695fefa2c8135666ec5c317cfd0784"));
var listOnboardingIntentsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("86c2029927bb49ff2e9930a375875cab7ecd1a12853195acb3a07dc656f484ed"));
var saveOnboardingIntentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("669cfc12da7467154a174042ef2c3f856a63967d3b49923f142222661bb373c7"));
var getSupportStatusFn = createServerFn({ method: "GET" }).handler(createSsrRpc("0733f558d6ed88f950857befa07945d59d768e40df2db5b74109875f9ac90e3b"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("cdd5b880dab17396f1f2ca3c1dc1c892a92f89fa44f2eee887a2e04988fe1da3"));
createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("cd7be7a13f1dcf74cd45d6e9ffa500ce0a20a74cad7de2cdfb614ca731293fea"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("b03551d609776c60cb47ba6274f7a00fc66fb4ecc36d21a39b661ea27717f4d2"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("86012279fbddffa13f882fc1338783272a596a27c624496aa60c3632058aa325"));
createServerFn({ method: "GET" }).handler(createSsrRpc("e245ec1be40006b781b7e81be44a2d550c4c6ad429b04ef53657314e61f9be63"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("7c9e09eda3700774639dbecdf65ffd8ab3e1ebd37b2350a3794a63257debcdfd"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("113c112be839a5f51c3d760d8b7f4f991b4c335ca90d3805f6f7867194313bca"));
createServerFn({ method: "POST" }).handler(createSsrRpc("f049ced30e06048db677b856081b2ab43a901bad08a3d8fbbaaa37cf919b9ebd"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("8573eb14385c3895565db0ea2fd42cdf4b3ff7389c8969103e3ad2ee8283fc94"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("eff25e5ee1bc398698cf538c7a44a288c48306513345af3536bcc54c7e1d10bf"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("e18062c7a14cdbb7df5997d3bb87290dc17d4c2c11e40f28ae4abbd312f3f2a9"));
//#endregion
export { saveOnboardingIntentFn as a, requestEmailVerificationFn as i, getSupportStatusFn as n, listOnboardingIntentsFn as r, confirmEmailVerificationFn as t };

//# sourceMappingURL=verification-seo-function-BsvW5vje.js.map