use std::fs;
use std::path::PathBuf;
use tauri::Manager;

#[derive(serde::Serialize, serde::Deserialize)]
struct AppConfig {
    api_key: String,
}

fn get_config_path(app_handle: &tauri::AppHandle) -> PathBuf {
    let app_dir = app_handle
        .path()
        .app_config_dir()
        .expect("Failed to get app config dir");
    
    fs::create_dir_all(&app_dir).expect("Failed to create config directory");
    app_dir.join("config.json")
}

#[tauri::command]
fn save_api_key(api_key: String, app_handle: tauri::AppHandle) -> Result<(), String> {
    let config = AppConfig { api_key };
    let config_path = get_config_path(&app_handle);
    
    let json = serde_json::to_string_pretty(&config)
        .map_err(|e| format!("Failed to serialize config: {}", e))?;
    
    fs::write(&config_path, json)
        .map_err(|e| format!("Failed to write config: {}", e))?;
    
    Ok(())
}

#[tauri::command]
fn get_api_key(app_handle: tauri::AppHandle) -> Result<String, String> {
    let config_path = get_config_path(&app_handle);
    
    if !config_path.exists() {
        return Err("No API key found".to_string());
    }
    
    let json = fs::read_to_string(&config_path)
        .map_err(|e| format!("Failed to read config: {}", e))?;
    
    let config: AppConfig = serde_json::from_str(&json)
        .map_err(|e| format!("Failed to parse config: {}", e))?;
    
    Ok(config.api_key)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![save_api_key, get_api_key])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}