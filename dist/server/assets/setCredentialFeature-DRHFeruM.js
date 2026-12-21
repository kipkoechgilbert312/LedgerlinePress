//#region node_modules/@aws-sdk/core/dist-es/submodules/client/setCredentialFeature.js
function setCredentialFeature(credentials, feature, value) {
	if (!credentials.$source) credentials.$source = {};
	credentials.$source[feature] = value;
	return credentials;
}
//#endregion
export { setCredentialFeature as t };

//# sourceMappingURL=setCredentialFeature-DRHFeruM.js.map