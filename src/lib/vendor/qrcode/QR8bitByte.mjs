// Vendored from qrcode-terminal (vendor/QRCode), MIT licence.
// Original QRCode for JavaScript: Copyright (c) 2009 Kazuhiko Arase, http://www.d-project.com/
// Licensed under the MIT license: http://www.opensource.org/licenses/mit-license.php
// @ts-nocheck (third-party logic, kept byte-for-byte apart from imports and exports)
// Converted from CommonJS to ES modules (imports and default exports only). The logic is unchanged.
import QRMode from './QRMode.mjs';

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

export default QR8bitByte;
