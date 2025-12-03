#!/bin/bash

# cleanup_old_files.sh
# Script to clean up old uploaded files from the e-commerce backend
# This script should be run periodically via cron job

set -euo pipefail

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
UPLOAD_DIR="${PROJECT_ROOT}/uploads"
LOG_FILE="${PROJECT_ROOT}/logs/cleanup.log"
DAYS_TO_KEEP="${CLEANUP_DAYS:-30}"  # Default to 30 days, can be overridden with env var

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    local level="$1"
    shift
    local message="$*"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')

    # Create log directory if it doesn't exist
    mkdir -p "$(dirname "$LOG_FILE")"

    # Log to file
    echo "[$timestamp] [$level] $message" >> "$LOG_FILE"

    # Also output to console with colors
    case "$level" in
        "INFO")
            echo -e "${GREEN}[INFO]${NC} $message"
            ;;
        "WARN")
            echo -e "${YELLOW}[WARN]${NC} $message"
            ;;
        "ERROR")
            echo -e "${RED}[ERROR]${NC} $message"
            ;;
        "DEBUG")
            echo -e "${BLUE}[DEBUG]${NC} $message"
            ;;
        *)
            echo "[$level] $message"
            ;;
    esac
}

# Check if directory exists
check_directory() {
    local dir="$1"
    if [[ ! -d "$dir" ]]; then
        log "WARN" "Directory does not exist: $dir"
        return 1
    fi
    return 0
}

# Get file age in days
get_file_age_days() {
    local file="$1"
    local file_date
    local current_date
    local age_days

    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        file_date=$(stat -f %m "$file")
        current_date=$(date +%s)
    else
        # Linux
        file_date=$(stat -c %Y "$file")
        current_date=$(date +%s)
    fi

    age_days=$(( (current_date - file_date) / 86400 ))
    echo "$age_days"
}

# Clean up files in a directory
cleanup_directory() {
    local dir="$1"
    local category="$2"
    local files_removed=0
    local total_size_removed=0
    local errors=0

    log "INFO" "Cleaning up $category files in: $dir"

    if ! check_directory "$dir"; then
        return 1
    fi

    # Find and process files
    while IFS= read -r -d '' file; do
        local age_days
        age_days=$(get_file_age_days "$file")

        if [[ $age_days -gt $DAYS_TO_KEEP ]]; then
            local file_size
            if [[ "$OSTYPE" == "darwin"* ]]; then
                file_size=$(stat -f %z "$file")
            else
                file_size=$(stat -c %s "$file")
            fi

            local filename=$(basename "$file")

            if rm "$file"; then
                log "INFO" "Removed $category file: $filename (age: ${age_days}d, size: ${file_size}B)"
                ((files_removed++))
                ((total_size_removed += file_size))
            else
                log "ERROR" "Failed to remove $category file: $filename"
                ((errors++))
            fi
        fi
    done < <(find "$dir" -type f -print0 2>/dev/null)

    # Convert bytes to human readable format
    local size_human
    if command -v numfmt >/dev/null 2>&1; then
        size_human=$(numfmt --to=iec --suffix=B "$total_size_removed")
    else
        size_human="${total_size_removed}B"
    fi

    log "INFO" "$category cleanup completed: $files_removed files removed, $size_human freed, $errors errors"

    return $errors
}

# Get directory size
get_directory_size() {
    local dir="$1"
    if check_directory "$dir"; then
        if command -v du >/dev/null 2>&1; then
            du -sh "$dir" 2>/dev/null | cut -f1
        else
            echo "Unknown"
        fi
    else
        echo "N/A"
    fi
}

# Generate cleanup report
generate_report() {
    local start_time="$1"
    local end_time="$2"
    local profile_errors="$3"

    local duration=$((end_time - start_time))
    local current_upload_size
    current_upload_size=$(get_directory_size "$UPLOAD_DIR")

    log "INFO" "=== Cleanup Report ==="
    log "INFO" "Start time: $(date -d @$start_time '+%Y-%m-%d %H:%M:%S' 2>/dev/null || date -r $start_time '+%Y-%m-%d %H:%M:%S')"
    log "INFO" "End time: $(date -d @$end_time '+%Y-%m-%d %H:%M:%S' 2>/dev/null || date -r $end_time '+%Y-%m-%d %H:%M:%S')"
    log "INFO" "Duration: ${duration}s"
    log "INFO" "Files older than: $DAYS_TO_KEEP days"
    log "INFO" "Current upload directory size: $current_upload_size"
    log "INFO" "Total errors: $profile_errors"
    log "INFO" "======================="
}

# Main cleanup function
main() {
    local start_time
    start_time=$(date +%s)

    log "INFO" "Starting file cleanup process"
    log "INFO" "Project root: $PROJECT_ROOT"
    log "INFO" "Upload directory: $UPLOAD_DIR"
    log "INFO" "Keeping files newer than $DAYS_TO_KEEP days"

    # Check if upload directory exists
    if ! check_directory "$UPLOAD_DIR"; then
        log "ERROR" "Upload directory does not exist. Nothing to clean up."
        exit 1
    fi

    local total_errors=0

    # Clean up profile images
    local profile_dir="${UPLOAD_DIR}/profile-images"
    if cleanup_directory "$profile_dir" "profile image"; then
        log "INFO" "Profile images cleanup completed successfully"
    else
        log "WARN" "Profile images cleanup completed with errors"
        ((total_errors++))
    fi

    # Add other file types here as needed
    # Example:
    # local product_dir="${UPLOAD_DIR}/product-images"
    # if cleanup_directory "$product_dir" "product image"; then
    #     log "INFO" "Product images cleanup completed successfully"
    # else
    #     log "WARN" "Product images cleanup completed with errors"
    #     ((total_errors++))
    # fi

    # Clean up empty directories
    log "INFO" "Cleaning up empty directories"
    find "$UPLOAD_DIR" -type d -empty -delete 2>/dev/null || true

    local end_time
    end_time=$(date +%s)

    generate_report "$start_time" "$end_time" "$total_errors"

    if [[ $total_errors -eq 0 ]]; then
        log "INFO" "File cleanup completed successfully"
        exit 0
    else
        log "WARN" "File cleanup completed with $total_errors category error(s)"
        exit 1
    fi
}

# Handle script arguments
usage() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -d, --days DAYS     Number of days to keep files (default: 30)"
    echo "  -l, --log FILE      Log file path (default: $LOG_FILE)"
    echo "  -u, --upload DIR    Upload directory path (default: $UPLOAD_DIR)"
    echo "  -v, --verbose       Enable verbose output"
    echo "  -n, --dry-run       Show what would be deleted without actually deleting"
    echo "  -h, --help          Show this help message"
    echo ""
    echo "Environment variables:"
    echo "  CLEANUP_DAYS        Number of days to keep files"
    echo ""
    echo "Examples:"
    echo "  $0                  # Use default settings"
    echo "  $0 -d 7             # Keep files for 7 days"
    echo "  $0 -v               # Verbose output"
    echo "  $0 -n               # Dry run mode"
    echo ""
    echo "Cron job example:"
    echo "  0 2 * * 0 $0 >> /var/log/cleanup.log 2>&1"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -d|--days)
            DAYS_TO_KEEP="$2"
            shift 2
            ;;
        -l|--log)
            LOG_FILE="$2"
            shift 2
            ;;
        -u|--upload)
            UPLOAD_DIR="$2"
            shift 2
            ;;
        -v|--verbose)
            set -x
            shift
            ;;
        -n|--dry-run)
            log "INFO" "DRY RUN MODE - No files will be deleted"
            # Override rm command for dry run
            rm() { echo "DRY RUN: would remove $*"; }
            export -f rm
            shift
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            log "ERROR" "Unknown option: $1"
            usage
            exit 1
            ;;
    esac
done

# Validate days parameter
if ! [[ "$DAYS_TO_KEEP" =~ ^[0-9]+$ ]] || [[ "$DAYS_TO_KEEP" -lt 1 ]]; then
    log "ERROR" "Invalid days value: $DAYS_TO_KEEP. Must be a positive integer."
    exit 1
fi

# Run main function
main "$@"
