import { NextRequest, NextResponse } from 'next/server';
import { esmScheduler } from '@/lib/esm/scheduler';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const taskName = searchParams.get('task');

    switch (action) {
      case 'status':
        const tasks = esmScheduler.getTaskStatus();
        return NextResponse.json({
          success: true,
          data: {
            totalTasks: tasks.length,
            enabledTasks: tasks.filter(t => t.enabled).length,
            runningTasks: tasks.filter(t => t.isRunning).length,
            tasks,
          },
        });

      case 'task-info':
        if (!taskName) {
          return NextResponse.json({
            success: false,
            error: 'Task name is required for task-info action',
          }, { status: 400 });
        }
        
        const taskInfo = esmScheduler.getTaskInfo(taskName);
        if (!taskInfo) {
          return NextResponse.json({
            success: false,
            error: 'Task not found',
          }, { status: 404 });
        }
        
        return NextResponse.json({
          success: true,
          data: taskInfo,
        });

      case 'run-now':
        if (!taskName) {
          return NextResponse.json({
            success: false,
            error: 'Task name is required for run-now action',
          }, { status: 400 });
        }
        
        try {
          const result = await esmScheduler.runTaskNow(taskName);
          return NextResponse.json({
            success: true,
            data: {
              taskName,
              executionResult: result,
              timestamp: new Date().toISOString(),
            },
          });
        } catch (error) {
          return NextResponse.json({
            success: false,
            error: error instanceof Error ? error.message : 'Task execution failed',
          }, { status: 500 });
        }

      default:
        // Default: return all task status
        const allTasks = esmScheduler.getTaskStatus();
        return NextResponse.json({
          success: true,
          data: {
            scheduler: 'ESM Intel Automated Task Scheduler',
            status: 'operational',
            tasks: allTasks,
            availableActions: ['status', 'task-info', 'run-now'],
            availableTasks: allTasks.map(t => t.name),
          },
        });
    }
  } catch (error) {
    console.error('Scheduler API error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, taskName, tasks } = await request.json();

    switch (action) {
      case 'start':
        if (taskName) {
          const success = esmScheduler.startTask(taskName);
          return NextResponse.json({
            success,
            message: success ? `Task ${taskName} started` : `Failed to start task ${taskName}`,
          });
        } else {
          esmScheduler.startAllTasks();
          return NextResponse.json({
            success: true,
            message: 'All tasks started',
          });
        }

      case 'stop':
        if (taskName) {
          const success = esmScheduler.stopTask(taskName);
          return NextResponse.json({
            success,
            message: success ? `Task ${taskName} stopped` : `Failed to stop task ${taskName}`,
          });
        } else {
          esmScheduler.stopAllTasks();
          return NextResponse.json({
            success: true,
            message: 'All tasks stopped',
          });
        }

      case 'batch-run':
        if (!tasks || !Array.isArray(tasks)) {
          return NextResponse.json({
            success: false,
            error: 'Tasks array is required for batch-run',
          }, { status: 400 });
        }

        const results = [];
        for (const task of tasks) {
          try {
            const result = await esmScheduler.runTaskNow(task);
            results.push({
              task,
              success: true,
              result,
            });
          } catch (error) {
            results.push({
              task,
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error',
            });
          }
        }

        const successCount = results.filter(r => r.success).length;
        return NextResponse.json({
          success: successCount === tasks.length,
          data: {
            totalTasks: tasks.length,
            successfulTasks: successCount,
            failedTasks: tasks.length - successCount,
            results,
          },
        });

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action. Available actions: start, stop, batch-run',
        }, { status: 400 });
    }
  } catch (error) {
    console.error('Scheduler POST API error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Emergency stop all tasks
    esmScheduler.stopAllTasks();
    
    return NextResponse.json({
      success: true,
      message: 'All scheduled tasks have been stopped',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Scheduler DELETE API error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to stop tasks',
    }, { status: 500 });
  }
}