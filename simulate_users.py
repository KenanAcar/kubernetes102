import argparse
import threading
import time
import urllib.request
import urllib.error

# Global counters
success_count = 0
error_count = 0
running = True

def simulate_user(url, duration):
    global success_count, error_count, running
    end_time = time.time() + duration
    
    while time.time() < end_time and running:
        try:
            with urllib.request.urlopen(url) as response:
                response.read()
                success_count += 1
        except Exception as e:
            error_count += 1
            # Optional: print error for debugging, but keep it quiet for speed
            # print(f"Error: {e}")
            pass

def main():
    global running
    parser = argparse.ArgumentParser(description='High-performance load generator.')
    parser.add_argument('-n', '--users', type=int, default=10, help='Number of concurrent threads (users)')
    parser.add_argument('-u', '--url', type=str, default='http://localhost', help='Target URL')
    parser.add_argument('-d', '--duration', type=int, default=30, help='Duration in seconds')
    
    args = parser.parse_args()
    
    print(f"Starting simulation: {args.users} users hitting {args.url} for {args.duration} seconds...")
    
    threads = []
    
    start_time = time.time()
    
    # Spawn threads
    for _ in range(args.users):
        t = threading.Thread(target=simulate_user, args=(args.url, args.duration))
        t.daemon = True
        t.start()
        threads.append(t)
        
    # Monitor loop
    try:
        while time.time() < start_time + args.duration:
            time.sleep(1)
            elapsed = time.time() - start_time
            rps = success_count / elapsed if elapsed > 0 else 0
            print(f"Elapsed: {elapsed:.0f}s | Requests: {success_count} | Errors: {error_count} | RPS: {rps:.2f}", end='\r')
    except KeyboardInterrupt:
        print("\nStopping simulation...")
        running = False

    # Wait for threads
    for t in threads:
        t.join(timeout=1)
        
    total_time = time.time() - start_time
    total_rps = success_count / total_time if total_time > 0 else 0
    
    print(f"\n\n--- Simulation Complete ---")
    print(f"Total Requests: {success_count}")
    #print(f"Total Errors:   {error_count}")
    print(f"Duration:       {total_time:.2f}s")
    print(f"Average RPS:    {total_rps:.2f}")

if __name__ == "__main__":
    main()
