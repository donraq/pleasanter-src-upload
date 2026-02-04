const fs = require('fs').promises;
const path = require('path');

// 設定
const apiKey = "xxxx"; // ここにAPIキーを設定
const baseUrl = "https://demo.pleasanter.org/";

// メイン関数
async function main() {
    // 引数チェック
    const filePath = process.argv[2];
    if (!filePath) {
        console.log("使用法: node index.js [ファイル名]");
        process.exit(1);
    }

    try {
        // ファイル読み込み
        const content = await fs.readFile(filePath, 'utf-8');

        const dirPath = path.dirname(filePath);
        const targetDir = path.basename(dirPath);
        console.log(`targetDir: ${targetDir}`);

        // 各ラベルから値を抽出
        const getValue = (label) => {
            const regex = new RegExp(`${label}:[ \t]*(.*)`);
            const match = content.match(regex);
            return match ? match[1].trim() : "";
        };

        const stopUpdate = getValue("#StopUpdate");
        if (stopUpdate.toLowerCase() === "true") {
            console.log("StopUpdate が true に設定されているため、更新をスキップします。");
            return;
        }

        const siteId = getValue("#SiteId");
        const id = getValue("#Id");
        const title = getValue("#Title");
        const name = getValue("#Name");
        const htmlPositionType = getValue("#HtmlPositionType");
        console.log(`SiteId:${siteId}, Id:${id}, Title:${title}, Name:${name}, HtmlPositionType:${htmlPositionType}`);

        // JSONペイロードの作成 (エスケープは自動で行われる)
        const jsonPayload = {
            ApiVersion: 1.1,
            ApiKey: apiKey,
        };
        if (targetDir === "scripts") {  //スクリプト
            jsonPayload.Scripts = [
                {
                    Id: parseInt(id) || 0,
                    Title: title,
                    Body: content,
                }
            ];
        } else if (targetDir === "htmls") { //HTML
            jsonPayload.Htmls = [
                {
                    Id: parseInt(id) || 0,
                    Title: title,
                    HtmlPositionType: htmlPositionType,
                    Body: content,
                }
            ];
        } else if (targetDir === "serverscripts") { //サーバースクリプト
            jsonPayload.ServerScripts = [
                {
                    Id: parseInt(id) || 0,
                    Title: title,
                    Name: name,
                    Body: content,
                }
            ];
        }
        const payload = JSON.stringify(jsonPayload);

        console.log(`Sending request to ${baseUrl}...`);

        // fetch を使用してリクエスト送信
        const response = await fetch(`${baseUrl}/api/items/${siteId}/updatesitesettings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
            },
            body: payload,
        });

        const responseText = await response.text();

        // レスポンスを表示
        console.log("Response from server:");
        console.log(responseText);
        console.log("Pleasanter source updated successfully. :)");

    } catch (err) {
        console.error(`エラー: ${err.message}`);
    }
}

// メイン関数を実行
main();