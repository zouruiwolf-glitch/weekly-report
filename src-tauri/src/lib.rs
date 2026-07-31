#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![save_data_url_to_downloads])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[tauri::command]
fn save_data_url_to_downloads(
    app: tauri::AppHandle,
    file_name: String,
    data_url: String,
) -> Result<String, String> {
    use base64::Engine;
    use tauri::Manager;

    let (_, encoded) = data_url
        .split_once(',')
        .ok_or_else(|| "文件数据格式不正确".to_string())?;

    let bytes = base64::engine::general_purpose::STANDARD
        .decode(encoded)
        .map_err(|error| format!("文件数据解析失败: {error}"))?;

    let downloads = app
        .path()
        .download_dir()
        .map_err(|error| format!("无法定位下载目录: {error}"))?;

    std::fs::create_dir_all(&downloads).map_err(|error| format!("下载目录创建失败: {error}"))?;
    let safe_file_name = sanitize_file_name(&file_name);
    let file_path = next_available_path(&downloads, &safe_file_name);
    std::fs::write(&file_path, bytes).map_err(|error| format!("文件写入失败: {error}"))?;

    Ok(file_path.to_string_lossy().to_string())
}

fn sanitize_file_name(file_name: &str) -> String {
    let sanitized = file_name.replace(['\\', '/', ':', '*', '?', '"', '<', '>', '|'], "_");
    let trimmed = sanitized.trim().trim_matches('.');

    if trimmed.is_empty() {
        "weekly-report-export".to_string()
    } else {
        trimmed.to_string()
    }
}

fn next_available_path(directory: &std::path::Path, file_name: &str) -> std::path::PathBuf {
    let requested = directory.join(file_name);
    if !requested.exists() {
        return requested;
    }

    let path = std::path::Path::new(file_name);
    let stem = path
        .file_stem()
        .and_then(|value| value.to_str())
        .unwrap_or("weekly-report-export");
    let extension = path.extension().and_then(|value| value.to_str());

    for copy_number in 1..=9_999 {
        let candidate_name = match extension {
            Some(extension) => format!("{stem} ({copy_number}).{extension}"),
            None => format!("{stem} ({copy_number})"),
        };
        let candidate = directory.join(candidate_name);

        if !candidate.exists() {
            return candidate;
        }
    }

    directory.join(format!("{stem}-{}", std::process::id()))
}

#[cfg(test)]
mod tests {
    use super::{next_available_path, sanitize_file_name};

    #[test]
    fn sanitizes_cross_platform_file_names() {
        assert_eq!(sanitize_file_name(" 周报:7/31?.pdf "), "周报_7_31_.pdf");
        assert_eq!(sanitize_file_name("..."), "weekly-report-export");
    }

    #[test]
    fn avoids_overwriting_existing_exports() {
        let test_dir = std::env::temp_dir().join(format!(
            "weekly-report-export-test-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .expect("system time should be after epoch")
                .as_nanos()
        ));
        std::fs::create_dir_all(&test_dir).expect("test directory should be created");
        std::fs::write(test_dir.join("report.pdf"), b"existing")
            .expect("fixture should be created");

        let available = next_available_path(&test_dir, "report.pdf");
        assert_eq!(
            available.file_name().and_then(|value| value.to_str()),
            Some("report (1).pdf")
        );

        std::fs::remove_dir_all(test_dir).expect("test directory should be removed");
    }
}
